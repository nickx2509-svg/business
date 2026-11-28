import crypto from "crypto";
import { Types } from "mongoose";
import { AuthError } from "../auth/auth.errors";
import User from "../../model/user.model";
import authSessionModel from "../../model/authSession.model";
import conversationMemberModel from "../../model/conversationMember.model";
import Membership from "../../model/membership.model";
import conversationModel from "../../model/conversation.model";
import departmentModel from "../../model/department.model";
import teamModel from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import { onlineFromSocket } from "../realtime/presence";

export type Id = Types.ObjectId;
export type Me = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE"; name: string };
export type ConvDoc = {
  _id: Id; companyId: Id; publicId?: string; kind: "DM" | "GROUP" | "BROADCAST"; name?: string; msgSeq: number;
  audienceKey?: string; dmKey?: string; createdBy?: Id; status?: string; lastAt?: Date; lastText?: string; createdAt?: Date;
};
export type MemberDoc = { _id: Id; conversationId: Id; userId: Id; role?: string; lastReadSeq: number };

export const EMOJI = ["👍", "✅", "❤️", "😂"];
export const sid = (v: unknown) => String(v);
export const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
export const newKey = () => crypto.randomBytes(18).toString("base64url");
export const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
export const nf = (w = "Conversation") => new AuthError(404, "NOT_FOUND", `${w} not found.`);
export const forbidden = (m = "You are not allowed to do that.") => new AuthError(403, "FORBIDDEN", m);
export const oneLine = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ").slice(0, n) : "");
export const body = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, n) : "");

export async function names(ids: unknown[]) {
  const c = Array.from(new Set(ids.filter(Boolean).map(sid)));
  if (!c.length) return new Map<string, string>();
  const u = await User.find({ _id: { $in: c } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}

/* "Active" means the person used ARGUS in the last 5 minutes */

export async function onlineSet(ids: unknown[]) {
  const c = Array.from(new Set(ids.filter(Boolean).map(sid)));
  if (!c.length) return new Set<string>();
  const live = await onlineFromSocket({ userIds: c });
  if (live) return new Set(live);
  const s = await authSessionModel.distinct("userId", { userId: { $in: c }, lastUsedAt: { $gte: new Date(Date.now() - 5 * 60_000) } });
  return new Set(s.map(sid));
}

export async function memberUserIds(convId: unknown): Promise<string[]> {
  return (await conversationMemberModel.find({ conversationId: convId }).distinct("userId")).map(sid);
}

export async function activeIds(companyId: string, ids?: string[]): Promise<string[]> {
  const q: Record<string, unknown> = { companyId, status: "ACTIVE" };
  if (ids) q.userId = { $in: ids };
  return (await Membership.find(q).distinct("userId")).map(sid);
}

/* Accepts the random public key or the database id. A conversation you are not in looks like it does not exist. */
export async function getConv(me: Me, ref: string) {
  if (typeof ref !== "string" || ref.length < 12 || ref.length > 40) throw nf();
  const c = await conversationModel.findOne({ companyId: me.companyId, $or: [{ publicId: ref }, ...(valid(ref) ? [{ _id: ref }] : [])] }).lean<ConvDoc>();
  if (!c || c.status === "ARCHIVED") throw nf();
  const m = await conversationMemberModel.findOne({ conversationId: c._id, userId: me.userId }).lean<MemberDoc>();
  if (!m) throw nf();
  return { c, m };
}

/* ---------------- broadcast audiences ---------------- */
export type Audience = { key: string; label: string; userIds: string[] };

export async function audienceOptions(me: Me) {
  if (me.role === "EMPLOYEE") return [] as { key: string; label: string }[];
  const out: { key: string; label: string }[] = [];
  if (me.role === "ADMIN") {
    out.push({ key: "company", label: "Everyone" });
    (await departmentModel.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>()).forEach((d) => out.push({ key: `dept:${sid(d._id)}`, label: `Department: ${d.name}` }));
  }
  const mine = me.role === "ADMIN" ? null : await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
  const teams = await teamModel.find({ companyId: me.companyId, status: "ACTIVE", ...(mine ? { _id: { $in: mine } } : {}) }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>();
  teams.forEach((t) => out.push({ key: `team:${sid(t._id)}`, label: `Team: ${t.name}` }));
  return out;
}

/* The permission check for every broadcast lives here */
export async function resolveAudience(me: Me, keyRaw: unknown): Promise<Audience> {
  if (me.role === "EMPLOYEE") throw forbidden("Only admins and managers can send broadcasts.");
  const key = typeof keyRaw === "string" ? keyRaw : "";
  const allowed = await audienceOptions(me);
  const hit = allowed.find((a) => a.key === key);
  if (!hit) throw forbidden("You cannot send to that audience.");
  let ids: string[];
  if (key === "company") ids = await activeIds(me.companyId);
  else if (key.startsWith("dept:")) ids = (await Membership.find({ companyId: me.companyId, status: "ACTIVE", departmentId: key.slice(5) }).distinct("userId")).map(sid);
  else ids = await activeIds(me.companyId, (await TeamMember.find({ companyId: me.companyId, teamId: key.slice(5) }).distinct("userId")).map(sid));
  return { key, label: hit.label, userIds: Array.from(new Set([...ids, me.userId])) };
}

/* Finds or creates the broadcast conversation for an audience and keeps its members in step */
export async function ensureBroadcast(me: Me, aud: Audience) {
  let c = await conversationModel.findOne({ companyId: me.companyId, kind: "BROADCAST", audienceKey: aud.key });
  if (!c) {
    try { c = await conversationModel.create({ companyId: me.companyId, kind: "BROADCAST", audienceKey: aud.key, name: aud.label, createdBy: me.userId, publicId: newKey() }); }
    catch (e) { if ((e as { code?: number }).code !== 11000) throw e; c = await Conversation.findOne({ companyId: me.companyId, kind: "BROADCAST", audienceKey: aud.key }); }
  }
  if (!c) throw new AuthError(500, "BROADCAST", "Could not create the broadcast.");
  if (c.status === "ARCHIVED") { c.status = "ACTIVE"; await c.save(); }
  if (!c.publicId) { c.publicId = newKey(); await c.save(); }

  const have = new Set(await memberUserIds(c._id));
  const want = new Set(aud.userIds);
  const added = aud.userIds.filter((u) => !have.has(u));
  const dropped = Array.from(have).filter((u) => !want.has(u));
  if (added.length) await conversationMemberModel.bulkWrite(added.map((u) => ({ updateOne: { filter: { conversationId: c!._id, userId: u }, update: { $setOnInsert: { companyId: me.companyId, conversationId: c!._id, userId: u, role: u === me.userId ? "OWNER" : "MEMBER", lastReadSeq: 0 } }, upsert: true } })));
  if (dropped.length) await conversationMemberModel.deleteMany({ conversationId: c._id, userId: { $in: dropped } });
  return { c: c.toObject() as ConvDoc, added, dropped };
}