import crypto from "crypto";
import { Types } from "mongoose";
import { AuthError } from "../auth/auth.errors";
import meetingModel from "../../model/meeting.model";
import TaskModal from "../../components/tasks/TaskModal";
import connectDB from "../db";
import { createTask, getTask } from "../tasks/tasks.service";
import Membership from "../../model/membership.model";
import { notify } from "../notifications/notify";
import { limited } from "../rateLimit";
import { AccessToken, RoomServiceClient } from "livekit-server-sdk";
import { names } from "../messenger/shared";
import { tell, tellNotes } from "./events";
function livekit() {
  const url = process.env.LIVEKIT_URL;
  const key = process.env.LIVEKIT_API_KEY;
  const secret = process.env.LIVEKIT_API_SECRET;

  // Added debug logs to verify environment variables are loaded correctly
  console.log("LIVEKIT CONFIG DEBUG:", {
    url,
    key,
    secretLength: secret ? secret.length : 0,
    secretSnippet: secret ? secret.slice(0, 4) + "..." : "MISSING",
  });

  if (!url || !key || !secret) {
    throw new AuthError(503, "VIDEO_NOT_CONFIGURED", "Video calls are not set up yet. Ask your admin.");
  }
  return { url, key, secret };
}
export type Me = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE"; name: string };
type Id = Types.ObjectId;
type MDoc = {
  _id: Id; title: string; kind: string; hostId: Id; invitedIds: Id[]; startAt: Date; durationMin: number; agenda: string; taskId?: Id | null;
  status: string; code: string; endedAt?: Date | null; attended: Id[]; notes: string;
  actions: { _id: Id; text: string; assigneeId: Id; createdBy: Id; taskId?: Id | null }[];
};

const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const nf = (w = "Meeting") => new AuthError(404, "NOT_FOUND", `${w} not found.`);
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ").slice(0, n) : "");
const EARLY = 10 * 60_000, GRACE = 60 * 60_000;
const LETTERS = "abcdefghjkmnpqrstuvwxyz";
const part = (n: number) => Array.from({ length: n }, () => LETTERS[crypto.randomInt(LETTERS.length)]).join("");
const makeCode = () => `${part(3)}-${part(4)}-${part(3)}`;
const roomOf = (id: unknown) => `argus-${sid(id)}`;

export function phaseOf(m: Pick<MDoc, "status" | "startAt" | "durationMin">, now = Date.now()) {
  if (m.status === "CANCELLED") return "cancelled" as const;
  if (m.status === "ENDED") return "ended" as const;
  const end = m.startAt.getTime() + m.durationMin * 60_000;
  if (now > end + GRACE) return "ended" as const;
  if (now >= m.startAt.getTime() - EARLY) return "open" as const;
  return "upcoming" as const;
}

/* A meeting you are not in looks exactly like one that does not exist, for admins too */
async function getMeeting(me: Me, id: string) {
  if (!valid(id)) throw nf();
  const m = await meetingModel.findOne({ _id: id, companyId: me.companyId, status: { $ne: "CANCELLED" }, $or: [{ hostId: me.userId }, { invitedIds: me.userId }] });
  if (!m) throw nf();
  return m as unknown as MDoc & { save: () => Promise<unknown> };
}
const isHost = (me: Me, m: MDoc) => sid(m.hostId) === me.userId;
const requireHost = (me: Me, m: MDoc) => { if (!isHost(me, m)) throw new AuthError(403, "FORBIDDEN", "Only the host can do that."); };



async function taskInfo(companyId: string, ids: unknown[]) {
  const clean = ids.filter(Boolean);
  if (!clean.length) return new Map<string, { key: string; title: string; status: string }>();
  const t = await TaskModal.find({ _id: { $in: clean }, companyId }).select("key title status").lean<{ _id: Id; key: string; title: string; status: string }[]>();
  return new Map(t.map((x) => [sid(x._id), x]));
}

/* ------------------------------------------------------------------ LIST */
export async function listMeetings(me: Me) {
  await connectDB();
  const rows = await meetingModel.find({ companyId: me.companyId, status: { $ne: "CANCELLED" }, $or: [{ hostId: me.userId }, { invitedIds: me.userId }] })
    .sort({ startAt: -1 }).limit(200).lean<MDoc[]>();
  const [nm, tk] = await Promise.all([
    names(rows.flatMap((r) => [r.hostId, ...r.invitedIds, ...r.actions.map((a) => a.assigneeId)])),
    taskInfo(me.companyId, rows.map((r) => r.taskId)),
  ]);

  const items = rows.map((m) => {
    const phase = phaseOf(m);
    return {
      id: sid(m._id), title: m.title, kind: m.kind, startAt: m.startAt, durationMin: m.durationMin, agenda: m.agenda, phase, live: m.status === "LIVE" && phase !== "ended",
      code: m.code, isHost: isHost(me, m), hostName: nm.get(sid(m.hostId)) ?? "Unknown",
      people: new Set([sid(m.hostId), ...m.invitedIds.map(sid)]).size,
      peopleNames: [sid(m.hostId), ...m.invitedIds.map(sid)].slice(0, 4).map((i) => nm.get(i) ?? "?"),
      task: m.taskId ? tk.get(sid(m.taskId)) ?? null : null,
      notes: phase === "ended" ? m.notes : "",
      actions: phase === "ended" ? m.actions.map((a) => ({ id: sid(a._id), text: a.text, assignee: nm.get(sid(a.assigneeId)) ?? "Unknown", done: !!a.taskId })) : [],
      attended: m.attended.length,
    };
  });
  return {
    meId: me.userId, meRole: me.role,
    upcoming: items.filter((i) => i.phase !== "ended").sort((a, b) => +new Date(a.startAt) - +new Date(b.startAt)),
    past: items.filter((i) => i.phase === "ended").slice(0, 40),
  };
}

/* ---------------------------------------------------------------- CREATE */
export async function createMeeting(me: Me, b: Record<string, unknown>) {
  await connectDB();
  if (limited(`meet:${me.userId}`, 20, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");

  const kind = b.kind === "HUDDLE" || b.kind === "VERIFICATION" ? b.kind : "MEETING";
  let title = clip(b.title, 80);
  let startAt = new Date();
  if (b.now !== true) {
    const t = typeof b.startAt === "string" ? new Date(b.startAt) : null;
    if (!t || Number.isNaN(t.getTime())) throw bad("Choose a start time.", "startAt");
    if (t.getTime() < Date.now() - 60_000) throw bad("The start time is in the past.", "startAt");
    if (t.getTime() > Date.now() + 365 * 864e5) throw bad("Choose a date within a year.", "startAt");
    startAt = t;
  }
  const durationMin = kind === "HUDDLE" ? 15 : Math.min(240, Math.max(5, Math.floor(Number(b.durationMin)) || 30));

  let invited = Array.from(new Set((Array.isArray(b.invitedIds) ? b.invitedIds.filter(valid) : []) as string[])).filter((x) => x !== me.userId);
  let taskId: Id | null = null;
  if (kind === "VERIFICATION") {
    if (me.role === "EMPLOYEE") throw new AuthError(403, "FORBIDDEN", "Only admins and managers can start a verification review.");
    const t = await getTask(me, String(b.taskId)); // proves the task is within your scope
    if (t.status !== "AWAITING_VERIFICATION") throw bad("That task is not waiting for verification.", "taskId");
    if (sid(t.assigneeId) === me.userId) throw bad("You cannot review your own task.", "taskId");
    taskId = t._id;
    invited = Array.from(new Set([...invited, sid(t.assigneeId)]));
    if (!title) title = `Verify: ${t.title}`.slice(0, 80);
  }
  if (title.length < 2) throw bad("Enter a title of at least 2 characters.", "title");
  if (invited.length > 50) throw bad("You can invite up to 50 people.", "invitedIds");
  if (b.now !== true && invited.length === 0) throw bad("Invite at least one person.", "invitedIds");
  if (invited.length) {
    const ok = await Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $in: invited } }).distinct("userId");
    if (ok.length !== invited.length) throw nf("Person");
  }

  let m: { _id: Id } | null = null;
  for (let i = 0; i < 5 && !m; i++) {
    try {
      m = await meetingModel.create({ companyId: me.companyId, title, kind, hostId: me.userId, invitedIds: invited, startAt, durationMin, agenda: clip(b.agenda, 500), taskId, code: makeCode() });
    } catch (e) { if ((e as { code?: number }).code !== 11000) throw e; }
  }
  if (!m) throw new AuthError(500, "CODE", "Could not create the meeting. Try again.");

  await notify(me.companyId, invited, { type: "MEETING_INVITE", title: `Invited: ${title}`, body: `Hosted by ${me.name}`, link: `/meetings/${sid(m._id)}`, actorId: me.userId });
  await tell([me.userId, ...invited], sid(m._id), "created");
  return { id: sid(m._id) };
}

/* ---------------------------------------------------------------- DETAIL */
export async function meetingDetail(me: Me, id: string) {
  await connectDB();
  const m = await getMeeting(me, id);
  const uids = Array.from(new Set([sid(m.hostId), ...m.invitedIds.map(sid)]));
  const [ms, nm, tk] = await Promise.all([
    Membership.find({ companyId: me.companyId, userId: { $in: uids } }).select("userId jobTitle").lean<{ userId: Id; jobTitle?: string }[]>(),
    names([...uids, ...m.actions.map((a) => a.assigneeId)]),
    taskInfo(me.companyId, [m.taskId]),
  ]);
  const title = new Map(ms.map((x) => [sid(x.userId), x.jobTitle ?? ""]));
  const attended = new Set(m.attended.map(sid));
  const host = isHost(me, m);

  return {
    id: sid(m._id), title: m.title, kind: m.kind, phase: phaseOf(m), startAt: m.startAt, durationMin: m.durationMin, agenda: m.agenda, code: m.code,
    host: { id: sid(m.hostId), name: nm.get(sid(m.hostId)) ?? "Unknown" }, isHost: host,
    members: uids.map((u) => ({ id: u, name: nm.get(u) ?? "Unknown", jobTitle: title.get(u) ?? "", joined: attended.has(u), isHost: u === sid(m.hostId) })),
    task: m.taskId ? (tk.get(sid(m.taskId)) ? { id: sid(m.taskId), ...tk.get(sid(m.taskId))! } : null) : null,
    notes: m.notes,
    actions: m.actions.map((a) => ({ id: sid(a._id), text: a.text, assigneeId: sid(a.assigneeId), assignee: nm.get(sid(a.assigneeId)) ?? "Unknown", done: !!a.taskId, canRemove: host || sid(a.createdBy) === me.userId })),
  };
}

/* ------------------------------------------------------------------ JOIN */
export async function joinMeeting(me: Me, id: string) {
  await connectDB();
  if (limited(`join:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many attempts. Wait a minute.");
  const m = await getMeeting(me, id);
  const p = phaseOf(m);
  if (p === "ended") throw new AuthError(410, "ENDED", "This meeting has ended.");
  if (p === "upcoming") throw new AuthError(409, "TOO_EARLY", "This meeting opens 10 minutes before it starts.");
  
  const lk = livekit();

  await meetingModel.updateOne({ _id: m._id, status: "SCHEDULED" }, { $set: { status: "LIVE" } });
  await meetingModel.updateOne({ _id: m._id }, { $addToSet: { attended: me.userId } });
  await tell([m.hostId, ...m.invitedIds], sid(m._id), "live");

  const identity = `${me.userId}~${crypto.randomBytes(3).toString("hex")}`;
  const at = new AccessToken(lk.key, lk.secret, { identity, name: me.name, ttl: "2h" });
  at.addGrant({ room: roomOf(m._id), roomJoin: true, canPublish: true, canSubscribe: true, canPublishData: true, roomAdmin: isHost(me, m) });

  const token = await at.toJwt();

  // Added log to inspect the token and parameters
  console.log("GENERATED LIVEKIT TOKEN:", token);
  console.log("GRANT ROOM:", roomOf(m._id));

  return { token, url: lk.url };
}

/* ------------------------------------------------------- END AND CANCEL */
export async function endMeeting(me: Me, id: string) {
  await connectDB();
  const m = await getMeeting(me, id);
  requireHost(me, m);
  await meetingModel.updateOne({ _id: m._id }, { $set: { status: "ENDED", endedAt: new Date() } });
  await tell([m.hostId, ...m.invitedIds], id, "ended");
  try {
    const lk = livekit();
    await new RoomServiceClient(lk.url.replace(/^wss:/, "https:").replace(/^ws:/, "http:"), lk.key, lk.secret).deleteRoom(roomOf(m._id)); // removes everyone
  } catch { /* nobody was in the room, or video is not configured */ }
  return { ended: true };
}

export async function cancelMeeting(me: Me, id: string) {
  await connectDB();
  const m = await getMeeting(me, id);
  requireHost(me, m);
  if (m.status !== "SCHEDULED") throw new AuthError(409, "STARTED", "A meeting that has started cannot be cancelled. End it instead.");
  await meetingModel.updateOne({ _id: m._id }, { $set: { status: "CANCELLED" } });
  await tell([m.hostId, ...m.invitedIds], id, "cancelled")
  await notify(me.companyId, m.invitedIds, { type: "MEETING_CANCELLED", title: `Cancelled: ${m.title}`, body: `Cancelled by ${me.name}`, link: "/meetings", actorId: me.userId });
  return { cancelled: true };
}

/* ----------------------------------------- notes, invites, action items */
export async function updateMeeting(me: Me, id: string, b: Record<string, unknown>) {
  await connectDB();
  const m = await getMeeting(me, id);
  const host = isHost(me, m);

  if (b.notes !== undefined) {
    requireHost(me, m);
    m.notes = typeof b.notes === "string" ? b.notes.replace(/\r\n/g, "\n").slice(0, 5000) : "";
  }
  if (b.inviteIds !== undefined) {
    requireHost(me, m);
    const want = Array.from(new Set((Array.isArray(b.inviteIds) ? b.inviteIds.filter(valid) : []) as string[])).filter((x) => x !== me.userId && !m.invitedIds.some((i) => sid(i) === x));
    if (want.length) {
      if (m.invitedIds.length + want.length > 50) throw bad("You can invite up to 50 people.");
      const ok = await Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $in: want } }).distinct("userId");
      if (ok.length !== want.length) throw nf("Person");
      m.invitedIds.push(...want.map((x) => new Types.ObjectId(x)));
      await notify(me.companyId, want, { type: "MEETING_INVITE", title: `Invited: ${m.title}`, body: `Hosted by ${me.name}`, link: `/meetings/${sid(m._id)}`, actorId: me.userId });
    }
  }
  const add = b.addAction as { text?: unknown; assigneeId?: unknown } | undefined;
  if (add) {
    const text = clip(add.text, 200);
    if (text.length < 2) throw bad("Write what needs to be done.");
    const who = valid(add.assigneeId) ? add.assigneeId : me.userId;
    if (![sid(m.hostId), ...m.invitedIds.map(sid)].includes(who)) throw bad("Choose someone who is in this meeting.");
    if (m.actions.length >= 30) throw bad("A meeting can have up to 30 action items.");
    m.actions.push({ text, assigneeId: new Types.ObjectId(who), createdBy: new Types.ObjectId(me.userId), taskId: null } as never);
  }
  if (valid(b.removeAction)) {
    const a = m.actions.find((x) => sid(x._id) === b.removeAction);
    if (a && !(host || sid(a.createdBy) === me.userId)) throw new AuthError(403, "FORBIDDEN", "You can only remove your own items.");
    m.actions = m.actions.filter((x) => sid(x._id) !== b.removeAction);
  }
  await m.save();
  const others = [m.hostId, ...m.invitedIds].filter((x) => sid(x) !== me.userId);
if (b.notes !== undefined) await tellNotes(others, id, m.notes);
if (b.addAction || b.removeAction || b.inviteIds) await tell([m.hostId, ...m.invitedIds], id, "changed");
  return { updated: true };
}

/* Turns action items into real tasks. The Tasks service decides who may assign to whom. */
export async function actionsToTasks(me: Me, id: string) {
  await connectDB();
  const m = await getMeeting(me, id);
  requireHost(me, m);
  let created = 0;
  const failed: { text: string; error: string }[] = [];
  for (const a of m.actions.filter((x) => !x.taskId)) {
    try {
      const t = await createTask(me, { title: a.text, description: `From the meeting “${m.title}”.`, assigneeId: sid(a.assigneeId), priority: "MEDIUM" });
      await meetingModel.updateOne({ _id: m._id, "actions._id": a._id }, { $set: { "actions.$.taskId": new Types.ObjectId(t.id) } });
      created++;
    } catch (e) { failed.push({ text: a.text, error: e instanceof AuthError ? e.message : "Could not create this task." }); }
  }
  return { created, failed };
}

/* Join with a code: only works for meetings you are already invited to */
export async function lookupCode(me: Me, codeRaw: string) {
  await connectDB();
  if (limited(`code:${me.userId}`, 15, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many attempts. Wait a minute.");
  const code = codeRaw.trim().toLowerCase().slice(0, 20);
  const m = await meetingModel.findOne({ companyId: me.companyId, code, status: { $ne: "CANCELLED" }, $or: [{ hostId: me.userId }, { invitedIds: me.userId }] }).select("_id");
  if (!m) throw nf();
  return { id: sid(m._id) };
}

