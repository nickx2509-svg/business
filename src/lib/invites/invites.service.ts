import { Types } from "mongoose";
import crypto from "crypto";

import User from "../../model/user.model";
import Membership from "../../model/membership.model";
import Invite from "../../model/invite.model";
import Team from "../../model/team.model";
import Department from "../../model/department.model";
import TeamMember from "../../model/TeamMember";
import { AuthError } from "../auth/auth.errors";
import { limited } from "../rateLimit";
import { deliverInvite } from "../email/deliver";
import connectDB from "../db";
import { audit } from "../audit/audit";
import departmentModel from "../../model/department.model";
import teamModel from "../../model/team.model";

type Me = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE"; name?: string };
type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
type Id = Types.ObjectId;

const DAYS = 7;
const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const hash = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
const app = () => (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");
const linkFor = (raw: string) => `${app()}/auth/accept-invite?token=${raw}`;
const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/* what each role may invite */
const allowedRoles = (r: Role): Role[] => (r === "ADMIN" ? ["EMPLOYEE", "MANAGER", "ADMIN"] : r === "MANAGER" ? ["EMPLOYEE"] : []);

export async function createData(me: Me) {
  await connectDB();
  const roles = allowedRoles(me.role);
  if (!roles.length) throw new AuthError(403, "FORBIDDEN", "You cannot invite people.");
  const [teams, departments, used] = await Promise.all([
    teamModel.find({ companyId: me.companyId, status: "ACTIVE" }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>(),
    me.role === "ADMIN" ? Department.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>() : [],
    Membership.countDocuments({ companyId: me.companyId, status: "ACTIVE" }),
  ]);
  return {
    roles,
    teams: teams.map((t) => ({ id: sid(t._id), name: t.name })),
    departments: departments.map((d) => ({ id: sid(d._id), name: d.name })),
    seats: { used, max: 100000, managersUsed: 0, maxManagers: 100000 },
  };
}

/* ------------------------------------------------------------ send */
function parseEmails(v: unknown): string[] {
  const raw = Array.isArray(v) ? v.join(",") : typeof v === "string" ? v : "";
  return Array.from(new Set(raw.split(/[\s,;]+/).map((x) => x.trim().toLowerCase()).filter(Boolean)));
}

export async function sendInvites(me: Me, b: Record<string, unknown>) {
  await connectDB();

  // Safely drop the legacy unique index if it still exists to prevent null collisions
  try {
    await Invite.collection.dropIndex("token_1");
  } catch (err) {
    // Index already dropped or doesn't exist; safe to ignore
  }

  if (!allowedRoles(me.role).length) throw new AuthError(403, "FORBIDDEN", "You cannot invite people.");
  if (limited(`invite:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many invites. Wait a minute.");

  const emails = parseEmails(b.emails ?? b.email);
  if (!emails.length) throw bad("Enter at least one email address.", "emails");
  if (emails.length > 20) throw bad("You can invite up to 20 people at once.", "emails");

  const role = (typeof b.role === "string" ? b.role : "EMPLOYEE") as Role;
  if (!allowedRoles(me.role).includes(role)) throw new AuthError(403, "FORBIDDEN", "You cannot invite someone with that role.");

  let teamId: Id | null = null, departmentId: Id | null = null;
  if (b.teamId) {
    if (!valid(b.teamId) || !(await teamModel.exists({ _id: b.teamId, companyId: me.companyId, status: "ACTIVE" }))) throw bad("Choose a valid team.", "teamId");
    teamId = new Types.ObjectId(b.teamId);
  }
  if (b.departmentId && me.role === "ADMIN") {
    if (!valid(b.departmentId) || !(await departmentModel.exists({ _id: b.departmentId, companyId: me.companyId }))) throw bad("Choose a valid department.", "departmentId");
    departmentId = new Types.ObjectId(b.departmentId);
  }

  const created: { id: string; email: string; role: Role; link: string; emailed: boolean; emailError: string | null; refreshed: boolean }[] = [];
  const skipped: { email: string; reason: string }[] = [];

  for (const email of emails) {
    if (!EMAIL.test(email)) { skipped.push({ email, reason: "This is not a valid email address." }); continue; }

    const u = await User.findOne({ email }).select("_id").lean<{ _id: Id }>();
    if (u && (await Membership.exists({ companyId: me.companyId, userId: u._id, status: "ACTIVE" }))) { skipped.push({ email, reason: "Already a member of this workspace." }); continue; }

    const raw = crypto.randomBytes(32).toString("base64url");
    const fields = { role, teamId, departmentId, invitedBy: new Types.ObjectId(me.userId), tokenHash: hash(raw), status: "PENDING", expiresAt: new Date(Date.now() + DAYS * 864e5), emailedAt: null };

    // Updated with returnDocument: 'after' to remove the Mongoose warning
    let inv = await Invite.findOneAndUpdate({ companyId: me.companyId, email, status: { $in: ["PENDING", "EXPIRED"] } }, { $set: fields }, { returnDocument: "after" });
    const refreshed = !!inv;
    if (!inv) inv = await Invite.create({ companyId: me.companyId, email, ...fields });

    const link = linkFor(raw);
    const mail = await deliverInvite({ inviterId: me.userId, companyId: me.companyId, to: email, role, link, inviteId: sid(inv._id), days: DAYS });
    if (mail.ok) await Invite.updateOne({ _id: inv._id }, { $set: { emailedAt: new Date() } });
    await audit(me, "INVITE_SENT", { type: "invite", id: sid(inv._id), summary: `Invited ${email} as ${role.toLowerCase()}` });

    created.push({ id: sid(inv._id), email, role, link, emailed: mail.ok, emailError: mail.ok ? null : mail.error ?? "The email could not be sent.", refreshed });
  }
  return { created, skipped };
}

/* ------------------------------------------------------------ list, resend, revoke */
export async function listInvites(me: Me) {
  await connectDB();
  if (!allowedRoles(me.role).length) throw new AuthError(403, "FORBIDDEN", "You cannot see invites.");
  await Invite.updateMany({ companyId: me.companyId, status: "PENDING", expiresAt: { $lt: new Date() } }, { $set: { status: "EXPIRED" } });
  const rows = await Invite.find({ companyId: me.companyId, status: { $in: ["PENDING", "EXPIRED"] }, ...(me.role === "ADMIN" ? {} : { invitedBy: me.userId }) })
    .sort({ createdAt: -1 }).limit(200).lean<{ _id: Id; email: string; role: Role; teamId?: Id | null; invitedBy: Id; status: string; expiresAt: Date; emailedAt?: Date | null }[]>();
  const [users, teams] = await Promise.all([
    User.find({ _id: { $in: rows.map((r) => r.invitedBy) } }).select("name").lean<{ _id: Id; name: string }[]>(),
    teamModel.find({ _id: { $in: rows.map((r) => r.teamId).filter(Boolean) } }).select("name").lean<{ _id: Id; name: string }[]>(),
  ]);
  const un = new Map(users.map((u) => [sid(u._id), u.name])), tn = new Map(teams.map((t) => [sid(t._id), t.name]));
  return {
    invites: rows.map((r) => ({ id: sid(r._id), email: r.email, role: r.role, teamName: r.teamId ? tn.get(sid(r.teamId)) ?? "" : "", invitedByName: un.get(sid(r.invitedBy)) ?? "Someone", status: r.status, expiresAt: r.expiresAt, emailed: !!r.emailedAt })),
  };
}

async function mine(me: Me, id: string) {
  if (!valid(id)) throw new AuthError(404, "NOT_FOUND", "Invite not found.");
  const inv = await Invite.findOne({ _id: id, companyId: me.companyId, status: { $in: ["PENDING", "EXPIRED"] }, ...(me.role === "ADMIN" ? {} : { invitedBy: me.userId }) });
  if (!inv) throw new AuthError(404, "NOT_FOUND", "Invite not found.");
  return inv;
}

export async function resendInvite(me: Me, id: string) {
  await connectDB();
  const inv = await mine(me, id);
  const raw = crypto.randomBytes(32).toString("base64url");
  inv.tokenHash = hash(raw); inv.status = "PENDING"; inv.expiresAt = new Date(Date.now() + DAYS * 864e5);
  await inv.save();
  const link = linkFor(raw);
  const mail = await deliverInvite({ inviterId: me.userId, companyId: me.companyId, to: inv.email, role: inv.role, link, inviteId: sid(inv._id), days: DAYS });
  if (mail.ok) await Invite.updateOne({ _id: inv._id }, { $set: { emailedAt: new Date() } });
  return { link, emailed: mail.ok, emailError: mail.ok ? null : mail.error ?? "The email could not be sent." };
}

export async function revokeInvite(me: Me, id: string) {
  await connectDB();
  const inv = await mine(me, id);
  await Invite.updateOne({ _id: inv._id }, { $set: { status: "REVOKED" } });
  return { revoked: true };
}