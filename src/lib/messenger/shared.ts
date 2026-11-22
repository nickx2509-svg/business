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


export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Me = { userId: string; companyId: string; role: Role };
export type Id = Types.ObjectId;
export type ConvDoc = {
  _id: Id; kind: "DM" | "GROUP" | "BROADCAST"; name: string; topic: string; createdBy: Id; audienceKey?: string;
  msgSeq: number; lastAt: Date; lastText: string; lastSenderId?: Id; save: () => Promise<unknown>;
};

export const sid = (v: unknown) => String(v);
export const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
export const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
export const nf = (w = "Conversation") => new AuthError(404, "NOT_FOUND", `${w} not found.`);
export const forbidden = (m: string) => new AuthError(403, "FORBIDDEN", m);
export const EMOJI = ["👍", "✅", "👀", "❤️", "🎉"];

export const oneLine = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().replace(/\s+/g, " ").slice(0, max) : "");
export const body = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\r\n/g, "\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").trim().slice(0, max) : "");

export async function names(ids: unknown[]) {
  const u = await User.find({ _id: { $in: Array.from(new Set(ids.map(sid))) } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}
export async function onlineSet(ids: unknown[]) {
  const r = await authSessionModel.distinct("userId", { userId: { $in: ids }, lastUsedAt: { $gt: new Date(Date.now() - 5 * 60_000) } });
  return new Set(r.map(sid));
}
export async function activeIds(companyId: string, ids: unknown[]) {
  const r = await Membership.find({ companyId, status: "ACTIVE", userId: { $in: ids } }).distinct("userId");
  return r.map(sid);
}
export async function memberUserIds(convId: unknown) {
  return (await conversationMemberModel.find({ conversationId: convId }).distinct("userId")).map(sid);
}

/* You must be a member. A conversation you are not in looks like one that does not exist.
   There is no admin bypass, so admins cannot read other people's messages. */
export async function getConv(me: Me, id: string) {
  if (!valid(id)) throw nf();
  const m = await conversationMemberModel.findOne({ companyId: me.companyId, conversationId: id, userId: me.userId });
  if (!m) throw nf();
  const c = await conversationModel.findOne({ _id: id, companyId: me.companyId, status: "ACTIVE" });
  if (!c) throw nf();
  return { c: c as unknown as ConvDoc, m };
}

/* ---------------- broadcast audiences ---------------- */
export async function audienceOptions(me: Me) {
  if (me.role === "EMPLOYEE") return [];
  const out: { key: string; label: string; group: string }[] = [];
  if (me.role === "ADMIN") {
    out.push({ key: "ALL", label: "Everyone", group: "Company" }, { key: "MANAGERS", label: "Managers", group: "Company" });
    const [d, t] = await Promise.all([
      departmentModel.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>(),
      teamModel.find({ companyId: me.companyId, status: "ACTIVE" }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>(),
    ]);
    d.forEach((x) => out.push({ key: `DEPT:${sid(x._id)}`, label: x.name, group: "Departments" }));
    t.forEach((x) => out.push({ key: `TEAM:${sid(x._id)}`, label: x.name, group: "Teams" }));
  } else {
    const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
    const [d, t] = await Promise.all([
      departmentModel.find({ companyId: me.companyId, headId: me.userId }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>(),
      teamModel.find({ _id: { $in: mine }, companyId: me.companyId, status: "ACTIVE" }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>(),
    ]);
    d.forEach((x) => out.push({ key: `DEPT:${sid(x._id)}`, label: x.name, group: "Departments" }));
    t.forEach((x) => out.push({ key: `TEAM:${sid(x._id)}`, label: x.name, group: "Teams" }));
  }
  return out;
}

export async function resolveAudience(me: Me, key: unknown) {
  if (typeof key !== "string") throw bad("Choose who receives this.", "audienceKey");
  if (me.role === "EMPLOYEE") throw forbidden("Only admins and managers can send broadcasts.");
  const [type, ref] = key.split(":");
  let label = "";
  let ids: string[] = [];

  if (key === "ALL" || key === "MANAGERS") {
    if (me.role !== "ADMIN") throw forbidden("Only admins can broadcast to the whole company.");
    label = key === "ALL" ? "Everyone" : "Managers";
    ids = (await Membership.find({ companyId: me.companyId, status: "ACTIVE", ...(key === "MANAGERS" ? { role: { $in: ["ADMIN", "MANAGER"] } } : {}) }).distinct("userId")).map(sid);
  } else if (type === "DEPT" && valid(ref)) {
    const d = await departmentModel.findOne({ _id: ref, companyId: me.companyId }).select("name headId");
    if (!d) throw nf("Department");
    if (me.role === "MANAGER" && sid(d.headId) !== me.userId) throw forbidden("You can only broadcast to a department you head.");
    label = d.name;
    ids = (await Membership.find({ companyId: me.companyId, status: "ACTIVE", departmentId: ref }).distinct("userId")).map(sid);
  } else if (type === "TEAM" && valid(ref)) {
    const t = await teamModel.findOne({ _id: ref, companyId: me.companyId, status: "ACTIVE" }).select("name");
    if (!t) throw nf("Team");
    if (me.role === "MANAGER" && !(await TeamMember.exists({ companyId: me.companyId, teamId: ref, userId: me.userId }))) {
      throw forbidden("You can only broadcast to a team you belong to.");
    }
    label = t.name;
    ids = await activeIds(me.companyId, await TeamMember.find({ companyId: me.companyId, teamId: ref }).distinct("userId"));
  } else throw bad("Choose who receives this.", "audienceKey");

  ids = Array.from(new Set([...ids, me.userId]));
  if (ids.length < 2) throw bad("This audience has no other people.", "audienceKey");
  return { key, label, ids };
}

/* One broadcast conversation per audience. Members are kept in step with the audience. */
export async function ensureBroadcast(me: Me, aud: { key: string; label: string; ids: string[] }) {
  const find = () => conversationModel.findOne({ companyId: me.companyId, audienceKey: aud.key, status: "ACTIVE" });
  let c = await find();
  if (!c) {
    try {
      c = await conversationModel.create({ companyId: me.companyId, kind: "BROADCAST", name: aud.label, audienceKey: aud.key, createdBy: me.userId });
    } catch (e) {
      if ((e as { code?: number }).code !== 11000) throw e;
      c = await find();
    }
  }
  if (!c) throw nf();
  const have = await memberUserIds(c._id);
  const add = aud.ids.filter((x) => !have.includes(x));
  const drop = have.filter((x) => !aud.ids.includes(x));
  if (add.length) {
    await conversationMemberModel.insertMany(add.map((u) => ({ companyId: me.companyId, conversationId: c!._id, userId: u, lastReadSeq: c!.msgSeq })), { ordered: false }).catch(() => undefined);
  }
  if (drop.length) await conversationMemberModel.deleteMany({ conversationId: c._id, userId: { $in: drop } });
  return { c: c as unknown as ConvDoc, added: add, dropped: drop };
}