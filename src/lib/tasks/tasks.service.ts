import { Types } from "mongoose";

import Task, { PRIORITIES, STATUSES } from "../../model/task.model";
import TaskFile from "../../model/taskFile.model";
import Counter from "../../model/counter.model";
import Membership from "../../model/membership.model";
import User from "../../model/user.model";
import Team from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import { DONE, actionsFor, perms, type Role, type Status } from "./tasks.rules";
import { canDeleteFile } from "./files.service";
import { AuthError } from "../auth/auth.errors";
import taskEvent from "../../model/taskEvent";
import connectDB from "../db";
import { limited } from "../rateLimit";
import { assertCanAddTask } from "../projects/projects.access";
import projectModel from "../../model/project.model";
import taskModel from "../../model/task.model";

export type Me = { userId: string; companyId: string; role: Role };
type Id = Types.ObjectId;
type Priority = (typeof PRIORITIES)[number];

type TaskDoc = {
  _id: Id; key: string; title: string; description: string; status: Status; priority: Priority; priorityRank: number;
  assigneeId: Id; createdById: Id; dueAt: Date | null; dueKey: Date; proofRequired: boolean; createdAt: Date;
  save: () => Promise<unknown>;
  startAt?: Date | null; doFirst?: boolean; teamId?: Id | null;
};

const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const nf = (name = "Task") => new AuthError(404, "NOT_FOUND", `${name} not found.`);
const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/[ \t]+/g, " ").slice(0, max) : "");
const NO_DATE = new Date("2999-12-31T00:00:00Z");
const RANK: Record<Priority, number> = { URGENT: 0, HIGH: 1, MEDIUM: 2, LOW: 3 };
const PAGE = 20;

/* ------------------------------------------------------------------
   Who can see what
------------------------------------------------------------------- */
async function teammateIds(me: Me) {
  const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
  if (!mine.length) return [me.userId];
  const teams = await Team.find({ companyId: me.companyId, status: "ACTIVE", _id: { $in: mine } }).distinct("_id");
  const ids = teams.length ? await TeamMember.find({ companyId: me.companyId, teamId: { $in: teams } }).distinct("userId") : [];
  return Array.from(new Set([me.userId, ...ids.map(sid)]));
}

async function scope(me: Me): Promise<Record<string, unknown>> {
  const base = { companyId: me.companyId };
  if (me.role === "ADMIN") return base;
  if (me.role === "MANAGER") return { ...base, $or: [{ assigneeId: { $in: await teammateIds(me) } }, { createdById: me.userId }] };
  return { ...base, $or: [{ assigneeId: me.userId }, { createdById: me.userId }] };
}

/* A task outside your scope looks exactly like a task that does not exist */
export async function getTask(me: Me, id: string) {
  if (!valid(id)) throw nf();
  const t = await taskModel.findOne({ $and: [{ _id: id }, await scope(me)] });
  if (!t) throw nf();
  return t as unknown as TaskDoc;
}

async function allowedAssigneeIds(me: Me): Promise<string[] | "ALL"> {
  if (me.role === "ADMIN") return "ALL";
  if (me.role === "MANAGER") return teammateIds(me);
  return [me.userId];
}

async function checkAssignee(me: Me, assigneeId: unknown) {
  if (!valid(assigneeId)) throw bad("Choose who this task is for.", "assigneeId");
  const allowed = await allowedAssigneeIds(me);
  if (allowed !== "ALL" && !allowed.includes(assigneeId)) throw new AuthError(403, "FORBIDDEN", "You cannot assign tasks to this person.");
  const m = await Membership.findOne({ companyId: me.companyId, userId: assigneeId, status: "ACTIVE" }).select("_id");
  if (!m) throw new AuthError(404, "NOT_FOUND", "Person not found.");
  return assigneeId;
}

async function names(ids: unknown[]) {
  const u = await User.find({ _id: { $in: Array.from(new Set(ids.map(sid))) } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}

/* ------------------------------------------------------------------
   LIST
------------------------------------------------------------------- */
const tabFilter = (me: Me, tab: string): Record<string, unknown> => {
  const open = { status: { $nin: DONE } };
  switch (tab) {
    case "mine": return { ...open, assigneeId: me.userId };
    case "review": return { status: "AWAITING_VERIFICATION", assigneeId: { $ne: me.userId } };
    case "overdue": return { ...open, dueAt: { $lt: new Date() } };
    case "done": return { status: { $in: DONE } };
    default: return open;
  }
};

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export async function listTasks(me: Me, qs: URLSearchParams) {
  await connectDB();
  const staffTabs = ["all", "mine", "review", "overdue", "done"];
  const tabs = me.role === "EMPLOYEE" ? ["all", "overdue", "done"] : staffTabs;
  let tab = qs.get("tab") ?? "all";
  if (!tabs.includes(tab)) tab = "all";

  const sc = await scope(me);
  const and: Record<string, unknown>[] = [sc, tabFilter(me, tab)];

  const q = clean(qs.get("q"), 60);
  if (q) { const rx = new RegExp(esc(q), "i"); and.push({ $or: [{ title: rx }, { key: rx }] }); }
  const st = (qs.get("status") ?? "").split(",").filter((s) => (STATUSES as readonly string[]).includes(s));
  if (st.length) and.push({ status: { $in: st } });
  const pr = (qs.get("priority") ?? "").split(",").filter((s) => (PRIORITIES as readonly string[]).includes(s));
  if (pr.length) and.push({ priority: { $in: pr } });
  const asg = qs.get("assignee");
  if (valid(asg)) and.push({ assigneeId: asg });
  const prj = qs.get("project");
  if (prj === "none") and.push({ projectId: null });
  else if (valid(prj)) and.push({ projectId: prj });
  
  const sortKey = qs.get("sort") ?? "due";
  const sort: Record<string, 1 | -1> =
    sortKey === "newest" ? { createdAt: -1 } : sortKey === "priority" ? { priorityRank: 1, dueKey: 1 } : sortKey === "title" ? { title: 1 } : { doFirst: -1, dueKey: 1, _id: 1 };
  const page = Math.max(1, Math.min(1000, parseInt(qs.get("page") ?? "1", 10) || 1));

  const where = { $and: and };
  const [rows, total, countsArr] = await Promise.all([
    taskModel.find(where).sort(sort).collation({ locale: "en", strength: 2 }).skip((page - 1) * PAGE).limit(PAGE).lean<TaskDoc[]>(),
    taskModel.countDocuments(where),
    Promise.all(tabs.map(async (t) => [t, await taskModel.countDocuments({ $and: [sc, tabFilter(me, t)] })] as const)),
  ]);

  const nm = await names(rows.flatMap((r) => [r.assigneeId, r.createdById]));
  const now = Date.now();
  return {
    meId: me.userId,
    meRole: me.role,
    tabs,
    counts: Object.fromEntries(countsArr),
    page, pageSize: PAGE, total,
    tasks: rows.map((t) => ({
      id: sid(t._id), key: t.key, title: t.title, status: t.status, priority: t.priority,
      dueAt: t.dueAt, overdue: !!t.dueAt && t.dueAt.getTime() < now && !DONE.includes(t.status),
      assignee: { id: sid(t.assigneeId), name: nm.get(sid(t.assigneeId)) ?? "Unknown" },
      createdBy: { id: sid(t.createdById), name: nm.get(sid(t.createdById)) ?? "Unknown" },
      selfAssigned: sid(t.assigneeId) === sid(t.createdById), proofRequired: t.proofRequired,
    })),
  };
}

/* ------------------------------------------------------------------
   ASSIGNEE SEARCH WITH SUGGESTIONS
------------------------------------------------------------------- */
export async function searchAssignees(me: Me, q: string) {
  await connectDB();
  const allowed = await allowedAssigneeIds(me);
  const ms = await Membership.find({ companyId: me.companyId, status: "ACTIVE", ...(allowed === "ALL" ? {} : { userId: { $in: allowed } }) })
    .select("userId role jobTitle").lean<{ userId: Id; role: Role; jobTitle?: string }[]>();
  const users = await User.find({ _id: { $in: ms.map((m) => m.userId) } }).select("name").lean<{ _id: Id; name: string }[]>();
  const nm = new Map(users.map((u) => [sid(u._id), u.name]));

  const load = await taskModel.aggregate<{ _id: Id; n: number }>([
    { $match: { companyId: new Types.ObjectId(me.companyId), assigneeId: { $in: ms.map((m) => m.userId) }, status: { $nin: DONE } } },
    { $group: { _id: "$assigneeId", n: { $sum: 1 } } },
  ]);
  const open = new Map(load.map((l) => [sid(l._id), l.n]));

  const needle = clean(q, 40).toLowerCase();
  const people = ms
    .map((m) => ({
      id: sid(m.userId), name: nm.get(sid(m.userId)) ?? "Unknown", jobTitle: m.jobTitle ?? "", role: m.role,
      open: open.get(sid(m.userId)) ?? 0, isYou: sid(m.userId) === me.userId,
    }))
    .filter((p) => !needle || `${p.name} ${p.jobTitle}`.toLowerCase().includes(needle))
    .sort((a, b) => a.open - b.open || a.name.localeCompare(b.name)) // least busy first
    .slice(0, 12);

  return { suggested: !needle, people };
}

/* ------------------------------------------------------------------
   CREATE
------------------------------------------------------------------- */
function parseDue(v: unknown): Date | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string") throw bad("Choose a valid due date.", "dueAt");
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00Z` : v);
  const t = d.getTime();
  if (Number.isNaN(t) || t < Date.now() - 36 * 3600_000 || t > Date.now() + 5 * 365 * 86400_000) throw bad("The due date must be today or later.", "dueAt");
  return d;
}

function parseStart(v: unknown): Date | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string") throw bad("Choose a valid start date.", "startAt");
  const d = new Date(/^\d{4}-\d{2}-\d{2}$/.test(v) ? `${v}T12:00:00Z` : v);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 2000 || d.getFullYear() > 2100) throw bad("Choose a valid start date.", "startAt");
  return d;
}

async function nextSeq(companyId: string): Promise<number> {
  for (let i = 0; i < 2; i++) {
    try {
      const c = await Counter.findOneAndUpdate({ companyId, name: "task" }, { $inc: { seq: 1 } }, { upsert: true, new: true, setDefaultsOnInsert: true });
      return c.seq;
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e;
    }
  }
  throw new AuthError(500, "COUNTER", "Could not number the task. Try again.");
}

export async function createTask(me: Me, body: Record<string, unknown>) {
  await connectDB();
  if (limited(`task:${me.userId}`, 40, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");

  const title = clean(body.title, 120);
  if (title.length < 2) throw bad("Enter a title of at least 2 characters.", "title");
  const priority = (body.priority ?? "MEDIUM") as Priority;
  if (!PRIORITIES.includes(priority)) throw bad("Choose a valid priority.", "priority");
  const assigneeId = await checkAssignee(me, body.assigneeId ?? me.userId);
  const dueAt = parseDue(body.dueAt);
  const startAt = parseStart(body.startAt);
  if (startAt && dueAt && startAt.getTime() > dueAt.getTime()) throw bad("The start date is after the due date.", "startAt");

  const projectId = body.projectId ? await assertCanAddTask(me, body.projectId) : null;

  let teamId: Types.ObjectId | null = null;
  if (body.teamId) {
    if (!valid(body.teamId)) throw bad("Choose a valid team.", "teamId");
    const ok = await Team.exists({ _id: body.teamId, companyId: me.companyId, status: "ACTIVE" });
    if (!ok) throw nf("Team");
    if (me.role !== "ADMIN" && !(await TeamMember.exists({ companyId: me.companyId, teamId: body.teamId, userId: me.userId }))) {
      throw new AuthError(403, "FORBIDDEN", "You can only use teams you belong to.");
    }
    if (!(await TeamMember.exists({ companyId: me.companyId, teamId: body.teamId, userId: assigneeId }))) {
      throw bad("The assignee is not in that team.", "assigneeId");
    }
    teamId = new Types.ObjectId(body.teamId as string);
  }

  const seq = await nextSeq(me.companyId);
  const t = await taskModel.create({
    companyId: me.companyId, seq, key: `ARG-${seq}`, title, description: clean(body.description, 2000), status: "QUEUED",
    priority, priorityRank: RANK[priority], assigneeId, createdById: me.userId, dueAt, dueKey: dueAt ?? NO_DATE,
    proofRequired: body.proofRequired === true, projectId, startAt, teamId,
  });
  await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "EVENT", actorId: me.userId, text: "created this task" });
  return { id: sid(t._id), key: t.key };
}

/* ------------------------------------------------------------------
   DETAIL
------------------------------------------------------------------- */
export async function taskDetail(me: Me, id: string) {
  await connectDB();
  const t = await getTask(me, id);
  const [events, files] = await Promise.all([
    taskEvent.find({ companyId: me.companyId, taskId: t._id }).sort({ createdAt: 1 }).limit(300).lean<{ _id: Id; kind: string; actorId: Id; text: string; createdAt: Date }[]>(),
    TaskFile.find({ companyId: me.companyId, taskId: t._id }).sort({ createdAt: 1 }).lean<{ _id: Id; kind: string; name: string; mime: string; size: number; uploadedBy: Id; locked?: boolean; createdAt: Date }[]>(),
  ]);
  const nm = await names([t.assigneeId, t.createdById, ...events.map((e) => e.actorId), ...files.map((f) => f.uploadedBy)]);
  const who = (v: unknown) => ({ id: sid(v), name: nm.get(sid(v)) ?? "Unknown" });
  const p = perms(me, t);
  const pid = (t as unknown as { projectId?: Id | null }).projectId;
  const proj = pid ? await projectModel.findOne({ _id: pid, companyId: me.companyId }).select("name key").lean<{ name: string; key: string }>() : null;
  void proj;

  return {
    task: {
      id: sid(t._id), key: t.key, title: t.title, description: t.description, status: t.status, priority: t.priority,
      dueAt: t.dueAt, overdue: !!t.dueAt && t.dueAt.getTime() < Date.now() && !DONE.includes(t.status),
      proofRequired: t.proofRequired, selfAssigned: sid(t.assigneeId) === sid(t.createdById),
      assignee: who(t.assigneeId), createdBy: who(t.createdById), createdAt: t.createdAt,
    },
    events: events.map((e) => ({ id: sid(e._id), kind: e.kind, actor: nm.get(sid(e.actorId)) ?? "Unknown", text: e.text, at: e.createdAt })),
    files: files.map((f) => ({
      id: sid(f._id), kind: f.kind, name: f.name, mime: f.mime, size: f.size, by: nm.get(sid(f.uploadedBy)) ?? "Unknown",
      at: f.createdAt, canDelete: canDeleteFile(me, t.status, f),
    })),
    actions: actionsFor(me, t).map((a) => ({ id: a.id, label: a.label, tone: a.tone, needsNote: !!a.needsNote })),
    can: p,
  };
}

/* ------------------------------------------------------------------
   EDIT AND REASSIGN
------------------------------------------------------------------- */
export async function updateTask(me: Me, id: string, body: Record<string, unknown>) {
  await connectDB();
  const t = await getTask(me, id);
  const p = perms(me, t);
  if (!p.edit) throw new AuthError(403, "FORBIDDEN", "You cannot edit this task now.");
  const notes: string[] = [];

  if (body.title !== undefined) {
    const v = clean(body.title, 120);
    if (v.length < 2) throw bad("Enter a title of at least 2 characters.", "title");
    t.title = v;
  }
  if (body.description !== undefined) t.description = clean(body.description, 2000);
  if (body.priority !== undefined) {
    if (!PRIORITIES.includes(body.priority as Priority)) throw bad("Choose a valid priority.", "priority");
    t.priority = body.priority as Priority;
    t.priorityRank = RANK[t.priority];
  }
  if (body.dueAt !== undefined) {
    const d = parseDue(body.dueAt);
    t.dueAt = d;
    t.dueKey = d ?? NO_DATE;
  }
  if (body.assigneeId !== undefined && sid(body.assigneeId) !== sid(t.assigneeId)) {
    if (!p.reassign) throw new AuthError(403, "FORBIDDEN", "This task can only be reassigned before work starts, by a manager or admin.");
    const next = await checkAssignee(me, body.assigneeId);
    t.assigneeId = new Types.ObjectId(next);
    t.status = "QUEUED";
    const nm = await names([next]);
    notes.push(`reassigned this task to ${nm.get(next) ?? "someone"}`);
  }
  if (body.projectId !== undefined) {
    const next = body.projectId ? sid(body.projectId) : null;
    const cur = (t as unknown as { projectId?: Id | null }).projectId;
    if (next !== (cur ? sid(cur) : null)) {
      const pid = next ? await assertCanAddTask(me, next) : null;
      (t as unknown as { projectId?: Id | null }).projectId = pid;
      notes.push(pid ? "moved this task to another project" : "removed this task from its project");
    }
  }
  if (body.startAt !== undefined) {
    const s = parseStart(body.startAt);
    if (s && t.dueAt && s.getTime() > t.dueAt.getTime()) throw bad("The start date is after the due date.", "startAt");
    t.startAt = s;
  }
  await t.save();
  await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "EVENT", actorId: me.userId, text: notes[0] ?? "edited the details" });
  return { id: sid(t._id) };
}

/* ------------------------------------------------------------------
   MOVE FORWARD (the state machine)
------------------------------------------------------------------- */
export async function transition(me: Me, id: string, actionId: unknown, noteRaw: unknown) {
  await connectDB();
  const t = await getTask(me, id);
  const action = actionsFor(me, t).find((a) => a.id === actionId);
  if (!action) throw new AuthError(409, "NOT_ALLOWED", "That step is not available for you right now. Refresh the page.");

  const note = clean(noteRaw, 1000);
  if (action.needsNote && note.length < 3) throw bad("Tell the assignee what needs to change.", "note");

  if (action.id === "submit") {
    const proofs = await TaskFile.countDocuments({ taskId: t._id, companyId: me.companyId, kind: "PROOF" });
    if (proofs === 0 && note.length < 3) throw bad("Attach at least one proof file or write a note before submitting.", "note");
  }

  const set: Record<string, unknown> = { status: action.to };
  const unset: Record<string, 1> = {};
  if (action.id === "verify") Object.assign(set, { verifiedById: me.userId, verifiedAt: new Date() });
  if (action.to === "CLOSED") set.closedAt = new Date();
  if (action.id === "reopen") { Object.assign(set, { closedAt: null, verifiedAt: null, verifiedById: null }); }
  void unset;

  const done = await taskModel.findOneAndUpdate({ _id: t._id, companyId: me.companyId, status: t.status }, { $set: set });
  if (!done) throw new AuthError(409, "CONFLICT", "This task just changed. Refresh and try again.");

  if (action.id === "submit") {
    await TaskFile.updateMany({ taskId: t._id, companyId: me.companyId, kind: "PROOF" }, { $set: { locked: true } });
    if (note) await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "PROOF_NOTE", actorId: me.userId, text: note });
  }
  const label = (s: string) => s.toLowerCase().replace(/_/g, " ");
  await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "EVENT", actorId: me.userId, text: `moved this task from ${label(t.status)} to ${label(action.to)}` });
  if (action.id === "reject") await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "COMMENT", actorId: me.userId, text: note });

  return { status: action.to };
}

export async function addComment(me: Me, id: string, textRaw: unknown) {
  await connectDB();
  if (limited(`comment:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many comments. Wait a minute.");
  const t = await getTask(me, id);
  const text = clean(textRaw, 1000);
  if (!text) throw bad("Write a comment first.", "text");
  await taskEvent.create({ companyId: me.companyId, taskId: t._id, kind: "COMMENT", actorId: me.userId, text });
  return { added: true };
}

export async function setDoFirst(me: Me, id: string, value: unknown) {
  await connectDB();
  const t = await getTask(me, id);
  if (sid(t.assigneeId) !== me.userId) throw new AuthError(403, "FORBIDDEN", "Only the person assigned can pin a task.");
  if (DONE.includes(t.status)) throw new AuthError(409, "DONE", "This task is already finished.");
  const on = value === true;
  if (on) {
    const n = await taskModel.countDocuments({ companyId: me.companyId, assigneeId: me.userId, doFirst: true, status: { $nin: DONE } });
    if (n >= 3 && !t.doFirst) throw new AuthError(409, "LIMIT", "You can pin up to 3 tasks. Unpin one first.");
  }
  await taskModel.updateOne({ _id: t._id, companyId: me.companyId }, { $set: { doFirst: on } });
  return { doFirst: on };
}