import { Types } from "mongoose";
import { AuthError } from "../auth/auth.errors";
import User from "../../model/user.model";
import authSessionModel from "../../model/authSession.model";
import Membership from "../../model/membership.model";
import conversationMemberModel from "../../model/conversationMember.model";
import conversationModel from "../../model/conversation.model";
import departmentModel from "../../model/department.model";
import teamModel from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import {
  activeIds, audienceOptions, bad, forbidden, getConv, memberUserIds, names, nf, onlineSet, oneLine, resolveAudience, sid, valid,
  type ConvDoc, type Id, type Me,
} from "./shared";
import connectDB from "../db";
import { publish } from "../../realtime/publish";
import { limited } from "../rateLimit";

const dup = (e: unknown) => (e as { code?: number })?.code === 11000;
const canManage = (me: Me, c: ConvDoc) => sid(c.createdBy) === me.userId || me.role === "ADMIN";

/* ---------------- the sidebar list ---------------- */
export async function listConversations(me: Me) {
  await connectDB();
  const mems = await conversationModel.find({ companyId: me.companyId, userId: me.userId }).lean<{ conversationId: Id; lastReadSeq: number; muted: boolean; pinned: boolean }[]>();
  const convs = await conversationModel.find({ _id: { $in: mems.map((m) => m.conversationId) }, companyId: me.companyId, status: "ACTIVE" })
    .sort({ lastAt: -1 }).lean<ConvDoc[]>();
  const ids = convs.map((c) => c._id);
  const dmIds = convs.filter((c) => c.kind === "DM").map((c) => c._id);

  const [others, counts] = await Promise.all([
    dmIds.length ? conversationMemberModel.find({ conversationId: { $in: dmIds }, userId: { $ne: me.userId } }).select("conversationId userId").lean<{ conversationId: Id; userId: Id }[]>() : Promise.resolve([]),
    conversationMemberModel.aggregate<{ _id: Id; n: number }>([{ $match: { conversationId: { $in: ids } } }, { $group: { _id: "$conversationId", n: { $sum: 1 } } }]),
  ]);
  const nm = await names([...others.map((o) => o.userId), ...convs.map((c) => c.lastSenderId).filter(Boolean)]);
  const online = await onlineSet(others.map((o) => o.userId));
  const state = new Map(mems.map((m) => [sid(m.conversationId), m]));
  const count = new Map(counts.map((c) => [sid(c._id), c.n]));
  const other = new Map(others.map((o) => [sid(o.conversationId), sid(o.userId)]));

  return {
    meId: me.userId,
    conversations: convs.map((c) => {
      const m = state.get(sid(c._id))!;
      const o = other.get(sid(c._id)) ?? null;
      return {
        id: sid(c._id), kind: c.kind, title: c.kind === "DM" ? (o ? nm.get(o) ?? "Unknown" : "Unknown") : c.name, topic: c.topic,
        otherUserId: o, online: !!o && online.has(o), memberCount: count.get(sid(c._id)) ?? 0,
        unread: Math.max(0, c.msgSeq - m.lastReadSeq), muted: m.muted, pinned: m.pinned,
        lastAt: c.msgSeq ? c.lastAt : null, lastText: c.lastText, lastSender: c.lastSenderId ? nm.get(sid(c.lastSenderId)) ?? "" : "",
      };
    }),
  };
}

export async function unreadTotal(me: Me) {
  await connectDB();
  const mems = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId, muted: false }).lean<{ conversationId: Id; lastReadSeq: number }[]>();
  const convs = await conversationModel.find({ _id: { $in: mems.map((m) => m.conversationId) }, status: "ACTIVE" }).select("msgSeq").lean<{ _id: Id; msgSeq: number }[]>();
  const seq = new Map(convs.map((c) => [sid(c._id), c.msgSeq]));
  return { total: mems.reduce((n, m) => n + Math.max(0, (seq.get(sid(m.conversationId)) ?? 0) - m.lastReadSeq), 0) };
}

/* ---------------- people and audiences for the "new" windows ---------------- */
export async function chatPeople(me: Me) {
  await connectDB();
  const ms = await Membership.find({ companyId: me.companyId, status: "ACTIVE" }).select("userId role jobTitle").lean<{ userId: Id; role: string; jobTitle?: string }[]>();
  const [nm, online, audiences] = await Promise.all([names(ms.map((m) => m.userId)), onlineSet(ms.map((m) => m.userId)), audienceOptions(me)]);
  return {
    people: ms.map((m) => ({ id: sid(m.userId), name: nm.get(sid(m.userId)) ?? "Unknown", jobTitle: m.jobTitle ?? "", role: m.role, online: online.has(sid(m.userId)) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
    audiences,
  };
}

/* ---------------- direct message: find or create ---------------- */
export async function openDm(me: Me, userId: unknown) {
  await connectDB();
  if (!valid(userId)) throw nf("Person");
  if (userId === me.userId) throw bad("You cannot message yourself.");
  if ((await activeIds(me.companyId, [userId])).length === 0) throw nf("Person");

  const dmKey = [me.userId, userId].sort().join(":");
  const find = () => conversationModel.findOne({ companyId: me.companyId, dmKey, status: "ACTIVE" }).select("_id");
  let c = await find();
  if (!c) {
    try {
      c = await conversationModel.create({ companyId: me.companyId, kind: "DM", dmKey, createdBy: me.userId });
      await conversationMemberModel.insertMany([me.userId, userId].map((u) => ({ companyId: me.companyId, conversationId: c!._id, userId: u })));
    } catch (e) {
      if (!dup(e)) throw e;
      c = await find();
    }
  }
  if (!c) throw nf();
  return { id: sid(c._id) };
}

/* ---------------- groups: any member may create one ---------------- */
export async function createGroup(me: Me, b: Record<string, unknown>) {
  await connectDB();
  if (limited(`group:${me.userId}`, 10, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");
  const name = oneLine(b.name, 50);
  if (name.length < 2) throw bad("Enter a group name of at least 2 characters.", "name");
  const raw = Array.isArray(b.memberIds) ? b.memberIds.filter(valid) : [];
  const wanted = Array.from(new Set(raw as string[])).filter((x) => x !== me.userId);
  if (wanted.length === 0) throw bad("Choose at least one person.", "memberIds");
  if (wanted.length > 99) throw bad("A group can have up to 100 people.", "memberIds");
  const ok = await activeIds(me.companyId, wanted);
  if (ok.length !== wanted.length) throw nf("Person");

  const c = await conversationModel.create({ companyId: me.companyId, kind: "GROUP", name, topic: oneLine(b.topic, 120), createdBy: me.userId });
  const all = [me.userId, ...wanted];
  await conversationMemberModel.insertMany(all.map((u) => ({ companyId: me.companyId, conversationId: c._id, userId: u })));
  await publish(wanted, "conversation:new", { convId: sid(c._id) });
  return { id: sid(c._id) };
}

/* ---------------- one conversation's details ---------------- */
export async function conversationDetail(me: Me, id: string) {
  await connectDB();
  const { c, m } = await getConv(me, id);
  const uids = await memberUserIds(c._id);
  const [ms, nm, online] = await Promise.all([
    Membership.find({ companyId: me.companyId, userId: { $in: uids }, status: "ACTIVE" }).select("userId role jobTitle").lean<{ userId: Id; role: string; jobTitle?: string }[]>(),
    names(uids), onlineSet(uids),
  ]);
  const members = ms.map((x) => ({
    id: sid(x.userId), name: nm.get(sid(x.userId)) ?? "Unknown", jobTitle: x.jobTitle ?? "", role: x.role,
    online: online.has(sid(x.userId)), isCreator: sid(x.userId) === sid(c.createdBy),
  })).sort((a, b) => Number(b.isCreator) - Number(a.isCreator) || a.name.localeCompare(b.name));

  let canPost = true;
  if (c.kind === "BROADCAST") canPost = await resolveAudience(me, c.audienceKey).then(() => true, () => false);
  const o = members.find((x) => x.id !== me.userId);

  return {
    id: sid(c._id), kind: c.kind, title: c.kind === "DM" ? o?.name ?? "Unknown" : c.name, topic: c.topic, createdBy: sid(c.createdBy),
    members, canPost, canManage: c.kind === "GROUP" && canManage(me, c), canLeave: c.kind === "GROUP",
    muted: m.muted, pinned: m.pinned, lastReadSeq: m.lastReadSeq,
  };
}

/* ---------------- mute, pin (anyone) and rename, topic (group managers) ---------------- */
export async function updateConversation(me: Me, id: string, b: Record<string, unknown>) {
  await connectDB();
  const { c, m } = await getConv(me, id);

  const prefs: Record<string, boolean> = {};
  if (typeof b.muted === "boolean") prefs.muted = b.muted;
  if (typeof b.pinned === "boolean") prefs.pinned = b.pinned;
  if (Object.keys(prefs).length) await conversationMemberModel.updateOne({ _id: m._id }, { $set: prefs });

  if (b.name !== undefined || b.topic !== undefined) {
    if (c.kind !== "GROUP") throw bad("Only groups can be renamed.");
    if (!canManage(me, c)) throw forbidden("Only the creator of this group, or an admin, can change it.");
    if (b.name !== undefined) {
      const n = oneLine(b.name, 50);
      if (n.length < 2) throw bad("Enter a group name of at least 2 characters.", "name");
      c.name = n;
    }
    if (b.topic !== undefined) c.topic = oneLine(b.topic, 120);
    await c.save();
    await publish(await memberUserIds(c._id), "conversation:update", { convId: sid(c._id) });
  }
  return { updated: true };
}

/* ---------------- people in a group ---------------- */
export async function addMembers(me: Me, id: string, userIds: unknown) {
  await connectDB();
  const { c } = await getConv(me, id);
  if (c.kind !== "GROUP") throw bad("People can only be added to groups.");
  const raw = Array.isArray(userIds) ? userIds.filter(valid) : [];
  const want = Array.from(new Set(raw as string[]));
  if (!want.length) throw bad("Choose at least one person.");
  const ok = await activeIds(me.companyId, want);
  if (ok.length !== want.length) throw nf("Person");
  if ((await memberUserIds(c._id)).length + want.length > 100) throw bad("A group can have up to 100 people.");

  await conversationMemberModel.insertMany(want.map((u) => ({ companyId: me.companyId, conversationId: c._id, userId: u, lastReadSeq: c.msgSeq })), { ordered: false }).catch(() => undefined);
  const all = await memberUserIds(c._id);
  await publish(want, "conversation:new", { convId: sid(c._id) });
  await publish(all.filter((u) => !want.includes(u)), "conversation:update", { convId: sid(c._id) });
  return { added: want.length };
}

export async function removeMember(me: Me, id: string, userId: string) {
  await connectDB();
  const { c } = await getConv(me, id);
  if (c.kind !== "GROUP") throw bad("People can only be removed from groups.");
  if (!canManage(me, c)) throw forbidden("Only the creator of this group, or an admin, can remove people.");
  if (!valid(userId)) throw nf("Person");
  if (sid(c.createdBy) === userId) throw forbidden("The creator cannot be removed.");
  await conversationMemberModel.deleteOne({ conversationId: c._id, userId });
  await publish([userId], "conversation:removed", { convId: sid(c._id) });
  await publish(await memberUserIds(c._id), "conversation:update", { convId: sid(c._id) });
  return { removed: true };
}

export async function leaveConversation(me: Me, id: string) {
  await connectDB();
  const { c } = await getConv(me, id);
  if (c.kind !== "GROUP") throw bad("You can only leave groups.");
  await conversationMemberModel.deleteOne({ conversationId: c._id, userId: me.userId });
  const rest = await conversationMemberModel.find({ conversationId: c._id }).sort({ _id: 1 }).select("userId").lean<{ userId: Id }[]>();
  if (rest.length === 0) await conversationMemberModel.updateOne({ _id: c._id }, { $set: { status: "DELETED" } });
  else {
    if (sid(c.createdBy) === me.userId) await conversationModel.updateOne({ _id: c._id }, { $set: { createdBy: rest[0].userId } }); // ownership passes on
    await publish(rest.map((r) => sid(r.userId)), "conversation:update", { convId: sid(c._id) });
  }
  return { left: true };
}

export async function deleteConversation(me: Me, id: string) {
  await connectDB();
  const { c } = await getConv(me, id);
  if (c.kind !== "GROUP") throw bad("Only groups can be deleted.");
  if (!canManage(me, c)) throw forbidden("Only the creator of this group, or an admin, can delete it.");
  const members = await memberUserIds(c._id);
  await conversationModel.updateOne({ _id: c._id }, { $set: { status: "DELETED" } }); // history is kept
  await publish(members, "conversation:removed", { convId: sid(c._id) });
  return { deleted: true };
}