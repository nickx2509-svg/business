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

import connectDB from "../db";
import { publish } from "../../realtime/publish";
import { limited } from "../rateLimit";
import { activeIds, bad, forbidden, getConv, Id, Me, names, newKey, nf, oneLine, onlineSet, sid, valid } from "./core";


const upsertMembers = (c: { _id: unknown }, companyId: string, rows: { userId: string; role?: string }[]) =>
  conversationMemberModel.bulkWrite(rows.map((r) => ({ updateOne: { filter: { conversationId: c._id, userId: r.userId }, update: { $setOnInsert: { companyId, conversationId: c._id, userId: r.userId, role: r.role ?? "MEMBER", lastReadSeq: 0 } }, upsert: true } })));

const idList = (v: unknown, me: Me) => Array.from(new Set((Array.isArray(v) ? v.filter(valid) : []) as string[])).filter((x) => x !== me.userId).slice(0, 100);

export async function openDm(me: Me, userId: unknown) {
  await connectDB();
  if (!valid(userId) || userId === me.userId) throw bad("Choose a person to message.");
  if ((await activeIds(me.companyId, [userId])).length !== 1) throw nf("Person");
  const dmKey = [me.userId, userId].sort().join("_");
  let c = await conversationModel.findOne({ companyId: me.companyId, dmKey });
  let created = false;
  if (!c) {
    try { c = await conversationModel.create({ companyId: me.companyId, kind: "DM", dmKey, createdBy: me.userId, publicId: newKey() }); created = true; }
    catch (e) { if ((e as { code?: number }).code !== 11000) throw e; c = await conversationModel.findOne({ companyId: me.companyId, dmKey }); }
  }
  if (!c) throw new AuthError(500, "DM", "Could not open the conversation.");
  if (c.status === "ARCHIVED") { c.status = "ACTIVE"; await c.save(); }
  if (!c.publicId) { c.publicId = newKey(); await c.save(); }
  await upsertMembers(c, me.companyId, [{ userId: me.userId }, { userId }]);
  if (created) await publish([userId], "conversation:new", { convId: sid(c._id) });
  return { id: sid(c._id), key: c.publicId as string };
}

export async function createGroup(me: Me, b: Record<string, unknown>) {
  await connectDB();
  if (limited(`grp:${me.userId}`, 10, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many groups. Wait a minute.");
  const name = oneLine(b.name, 60);
  if (name.length < 2) throw bad("Give the group a name of at least 2 characters.", "name");
  const ids = idList(b.memberIds ?? b.userIds, me);
  if (!ids.length) throw bad("Choose at least one person.", "memberIds");
  if ((await activeIds(me.companyId, ids)).length !== ids.length) throw nf("Person");

  const c = await conversationModel.create({ companyId: me.companyId, kind: "GROUP", name, createdBy: me.userId, publicId: newKey() });
  await upsertMembers(c, me.companyId, [{ userId: me.userId, role: "OWNER" }, ...ids.map((userId) => ({ userId }))]);
  await publish(ids, "conversation:new", { convId: sid(c._id) });
  return { id: sid(c._id), key: c.publicId as string };
}

export async function conversationDetail(me: Me, ref: string) {
  await connectDB();
  const { c, m } = await getConv(me, ref);
  const rows = await conversationMemberModel.find({ conversationId: c._id }).select("userId role").lean<{ userId: unknown; role?: string }[]>();
  const [nm, on] = await Promise.all([names(rows.map((r) => r.userId)), onlineSet(rows.map((r) => r.userId))]);
  const peer = c.kind === "DM" ? rows.find((r) => sid(r.userId) !== me.userId) : null;
  return {
    id: sid(c._id), key: c.publicId, kind: c.kind, name: c.kind === "DM" ? nm.get(sid(peer?.userId)) ?? "Unknown" : c.name,
    members: rows.map((r) => ({ id: sid(r.userId), name: nm.get(sid(r.userId)) ?? "Unknown", owner: r.role === "OWNER", online: on.has(sid(r.userId)) })),
    canManage: c.kind === "GROUP" && (m.role === "OWNER" || me.role === "ADMIN"),
  };
}

async function manager(me: Me, ref: string) {
  const { c, m } = await getConv(me, ref);
  if (c.kind !== "GROUP") throw forbidden("Only groups can be changed.");
  if (m.role !== "OWNER" && me.role !== "ADMIN") throw forbidden("Only the group owner or an admin can do that.");
  return c;
}

export async function updateConversation(me: Me, ref: string, b: Record<string, unknown>) {
  await connectDB();
  const c = await manager(me, ref);
  const name = oneLine(b.name, 60);
  if (name.length < 2) throw bad("Give the group a name of at least 2 characters.", "name");
  await conversationModel.updateOne({ _id: c._id }, { $set: { name } });
  return { renamed: true };
}

export async function addMembers(me: Me, ref: string, userIds: unknown) {
  await connectDB();
  const c = await manager(me, ref);
  const ids = idList(userIds, me);
  if (!ids.length) throw bad("Choose at least one person.");
  if ((await activeIds(me.companyId, ids)).length !== ids.length) throw nf("Person");
  await upsertMembers(c, me.companyId, ids.map((userId) => ({ userId })));
  await publish(ids, "conversation:new", { convId: sid(c._id) });
  return { added: ids.length };
}

export async function removeMember(me: Me, ref: string, userId: string) {
  await connectDB();
  const c = await manager(me, ref);
  const t = await conversationMemberModel.findOne({ conversationId: c._id, userId }).lean<{ role?: string }>();
  if (!t) throw nf("Person");
  if (t.role === "OWNER") throw forbidden("The owner cannot be removed. Delete the group instead.");
  await conversationMemberModel.deleteOne({ conversationId: c._id, userId });
  await publish([userId], "conversation:removed", { convId: sid(c._id) });
  return { removed: true };
}

export async function leaveConversation(me: Me, ref: string) {
  await connectDB();
  const { c, m } = await getConv(me, ref);
  if (c.kind === "DM") throw bad("You cannot leave a direct message.");
  await conversationMemberModel.deleteOne({ conversationId: c._id, userId: me.userId });
  if (m.role === "OWNER") { // hand the group to the longest-standing member
    const next = await conversationMemberModel.findOne({ conversationId: c._id }).sort({ createdAt: 1 }).select("_id");
    if (next) await conversationMemberModel.updateOne({ _id: next._id }, { $set: { role: "OWNER" } });
  }
  await publish([me.userId], "conversation:removed", { convId: sid(c._id) });
  return { left: true };
}

export async function deleteConversation(me: Me, ref: string) {
  await connectDB();
  const { c, m } = await getConv(me, ref);
  const ok = c.kind === "GROUP" ? m.role === "OWNER" || me.role === "ADMIN" : c.kind === "BROADCAST" && (me.role === "ADMIN" || sid(c.createdBy) === me.userId);
  if (!ok) throw forbidden("You cannot delete this conversation.");
  const ids = (await conversationMemberModel.find({ conversationId: c._id }).distinct("userId")).map(sid);
  await conversationModel.updateOne({ _id: c._id }, { $set: { status: "ARCHIVED" } });
  await publish(ids, "conversation:removed", { convId: sid(c._id) });
  return { deleted: true };
}


/* Everyone in the workspace you can start a chat with */
export async function chatPeople(me: Me) {
  await connectDB();
  const staff = await Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $ne: me.userId } })
    .select("userId role jobTitle").lean<{ userId: Id; role: string; jobTitle?: string }[]>();
  const ids = staff.map((s) => s.userId);
  const [nm, on] = await Promise.all([names(ids), onlineSet(ids)]);
  return {
    people: staff.map((s) => ({ id: sid(s.userId), name: nm.get(sid(s.userId)) ?? "Unknown", jobTitle: s.jobTitle ?? "", role: s.role, online: on.has(sid(s.userId)) }))
      .sort((a, b) => a.name.localeCompare(b.name)),
  };
}