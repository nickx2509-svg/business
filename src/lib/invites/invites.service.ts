import { Types } from "mongoose";

import { EMAIL_RE, baseUrl, expireStale, expiryDate, hashToken, linkFor, newToken, seatInfo } from "../invites";
import User from "../../model/user.model";
import Membership from "../../model/membership.model";
import Invite from "../../model/invite.model";
import Team from "../../model/team.model";
import Department from "../../model/department.model";
import TeamMember from "../../model/TeamMember";
import { AuthError } from "../auth/auth.errors";
import { limited } from "../rateLimit";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
type Me = { userId: string; companyId: string; role: Role };

const oid = (v: unknown) => Types.ObjectId.isValid(String(v));

/* ---------- what the invite window needs ---------- */
export async function createData(me: Me) {
  const teamFilter: Record<string, unknown> = { companyId: me.companyId, status: "ACTIVE" };
  if (me.role === "MANAGER") {
    const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
    teamFilter._id = { $in: mine }; // managers invite only into their own teams
  }
  const [teams, departments, seats] = await Promise.all([
    Team.find(teamFilter).select("name departmentId").sort({ name: 1 }).lean<{ _id: Types.ObjectId; name: string; departmentId?: Types.ObjectId | null }[]>(),
    me.role === "ADMIN"
      ? Department.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Types.ObjectId; name: string }[]>()
      : Promise.resolve([] as { _id: Types.ObjectId; name: string }[]),
    seatInfo(me.companyId),
  ]);
  return {
    canInviteManagers: me.role === "ADMIN",
    teams: teams.map((t) => ({ id: String(t._id), name: t.name, departmentId: t.departmentId ? String(t.departmentId) : null })),
    departments: departments.map((d) => ({ id: String(d._id), name: d.name })),
    seats,
  };
}

/* ---------- list (managers see only their own) ---------- */
export async function listInvites(me: Me) {
  await expireStale(me.companyId);
  const filter: Record<string, unknown> = { companyId: me.companyId, status: { $in: ["PENDING", "EXPIRED"] } };
  if (me.role === "MANAGER") filter.invitedBy = me.userId;

  const rows = await Invite.find(filter).sort({ createdAt: -1 }).limit(200)
    .select("email role jobTitle departmentId teamId invitedBy status expiresAt createdAt")
    .lean<{ _id: Types.ObjectId; email: string; role: string; jobTitle: string; departmentId?: Types.ObjectId | null; teamId?: Types.ObjectId | null; invitedBy: Types.ObjectId; status: string; expiresAt: Date; createdAt: Date }[]>();

  const ids = (k: "teamId" | "departmentId" | "invitedBy") => Array.from(new Set(rows.map((r) => r[k]).filter(Boolean).map(String)));
  type N = { _id: Types.ObjectId; name: string };
  const [teams, depts, users] = await Promise.all([
    Team.find({ _id: { $in: ids("teamId") }, companyId: me.companyId }).select("name").lean<N[]>(),
    Department.find({ _id: { $in: ids("departmentId") }, companyId: me.companyId }).select("name").lean<N[]>(),
    User.find({ _id: { $in: ids("invitedBy") } }).select("name").lean<N[]>(),
  ]);
  const nm = (l: N[], id?: Types.ObjectId | null) => (id ? l.find((x) => String(x._id) === String(id))?.name ?? null : null);

  return rows.map((r) => ({
    id: String(r._id), email: r.email, role: r.role, jobTitle: r.jobTitle, status: r.status,
    teamId: r.teamId ? String(r.teamId) : null, teamName: nm(teams, r.teamId), departmentName: nm(depts, r.departmentId),
    invitedByName: nm(users, r.invitedBy) ?? "Unknown", createdAt: r.createdAt, expiresAt: r.expiresAt,
  }));
}

/* ---------- create (one or many emails) ---------- */
export async function createInvites(me: Me, origin: string, body: Record<string, unknown>) {
  if (limited(`invite:${me.userId}`, 15, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many invites. Wait a minute and try again.");

  const raw: unknown[] = Array.isArray(body.emails) ? body.emails : typeof body.email === "string" ? [body.email] : [];
  const emails = Array.from(new Set(raw.filter((e): e is string => typeof e === "string").map((e) => e.trim().toLowerCase()).filter(Boolean)));
  if (emails.length === 0) throw new AuthError(400, "VALIDATION_ERROR", "Enter at least one email address.");
  if (emails.length > 20) throw new AuthError(400, "VALIDATION_ERROR", "You can invite up to 20 people at once.");
  const bad = emails.filter((e) => e.length > 254 || !EMAIL_RE.test(e));
  if (bad.length) throw new AuthError(400, "VALIDATION_ERROR", `These do not look like emails: ${bad.join(", ")}`);

  const role = body.role;
  if (role !== "EMPLOYEE" && role !== "MANAGER") throw new AuthError(400, "VALIDATION_ERROR", "Choose a role.");
  if (me.role === "MANAGER" && role !== "EMPLOYEE") throw new AuthError(403, "FORBIDDEN", "Managers can only invite employees.");

  const jobTitle = typeof body.jobTitle === "string" ? body.jobTitle.trim().slice(0, 60) : "";
  const wantTeam = typeof body.teamId === "string" && body.teamId ? body.teamId : null;
  const wantDept = typeof body.departmentId === "string" && body.departmentId ? body.departmentId : null;
  if ((wantTeam && !oid(wantTeam)) || (wantDept && !oid(wantDept))) throw new AuthError(400, "VALIDATION_ERROR", "Invalid team or department.");

  let teamId: Types.ObjectId | null = null;
  let departmentId: Types.ObjectId | null = null;

  if (wantTeam) {
    const team = await Team.findOne({ _id: wantTeam, companyId: me.companyId, status: "ACTIVE" }).select("departmentId").lean<{ _id: Types.ObjectId; departmentId?: Types.ObjectId | null }>();
    if (!team) throw new AuthError(404, "NOT_FOUND", "Team not found.");
    if (me.role === "MANAGER" && !(await TeamMember.exists({ companyId: me.companyId, teamId: team._id, userId: me.userId }))) {
      throw new AuthError(403, "FORBIDDEN", "You can only invite people to teams you belong to.");
    }
    if (wantDept && String(team.departmentId ?? "") !== wantDept) throw new AuthError(400, "VALIDATION_ERROR", "That team does not belong to the selected department.");
    teamId = team._id;
    departmentId = team.departmentId ?? null;
  } else if (wantDept) {
    if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only admins can invite directly into a department.");
    const dept = await Department.findOne({ _id: wantDept, companyId: me.companyId }).select("_id");
    if (!dept) throw new AuthError(404, "NOT_FOUND", "Department not found.");
    departmentId = dept._id;
  }

  await expireStale(me.companyId);
  const skipped: { email: string; reason: string }[] = [];

  const users = await User.find({ email: { $in: emails } }).select("_id email").lean<{ _id: Types.ObjectId; email: string }[]>();
  const members = users.length
    ? await Membership.find({ companyId: me.companyId, userId: { $in: users.map((u) => u._id) }, status: "ACTIVE" }).select("userId").lean<{ userId: Types.ObjectId }[]>()
    : [];
  const memberIds = new Set(members.map((m) => String(m.userId)));
  const alreadyIn = new Set(users.filter((u) => memberIds.has(String(u._id))).map((u) => u.email.toLowerCase()));
  const pending = await Invite.find({ companyId: me.companyId, email: { $in: emails }, status: "PENDING" }).select("email").lean<{ email: string }[]>();
  const alreadyInvited = new Set(pending.map((p) => p.email));

  const todo: string[] = [];
  for (const e of emails) {
    if (alreadyIn.has(e)) skipped.push({ email: e, reason: "Already in this workspace" });
    else if (alreadyInvited.has(e)) skipped.push({ email: e, reason: "Already has a pending invite" });
    else todo.push(e);
  }
  if (todo.length === 0) throw new AuthError(409, "NOBODY_NEW", "Nobody new to invite. " + skipped.map((s) => `${s.email}: ${s.reason}`).join("; "));

  const seats = await seatInfo(me.companyId);
  if (seats.used + todo.length > seats.max) {
    const left = Math.max(0, seats.max - seats.used);
    throw new AuthError(409, "NO_SEATS", left === 0 ? "You have no seats left. Upgrade your plan to invite more people." : `You only have ${left} seat${left === 1 ? "" : "s"} left.`);
  }
  if (role === "MANAGER" && seats.managersUsed + todo.length > seats.maxManagers) throw new AuthError(409, "NO_MANAGER_SEATS", "Your plan has no manager seats left.");

  const base = baseUrl(origin);
  const created: { id: string; email: string; link: string }[] = [];
  for (const email of todo) {
    const token = newToken();
    try {
      const inv = await Invite.create({ companyId: me.companyId, email, tokenHash: hashToken(token), role, jobTitle, departmentId, teamId, invitedBy: me.userId, status: "PENDING", expiresAt: expiryDate() });
      created.push({ id: String(inv._id), email, link: linkFor(base, token) });
    } catch (err) {
      if ((err as { code?: number })?.code === 11000) skipped.push({ email, reason: "Already has a pending invite" });
      else throw err;
    }
  }
  return { created, skipped };
}

/* ---------- revoke and new link ---------- */
const mine = (me: Me, id: string) => {
  if (!oid(id)) throw new AuthError(404, "NOT_FOUND", "Invite not found.");
  const f: Record<string, unknown> = { _id: id, companyId: me.companyId, status: { $in: ["PENDING", "EXPIRED"] } };
  if (me.role === "MANAGER") f.invitedBy = me.userId;
  return f;
};

export async function revokeInvite(me: Me, id: string) {
  const r = await Invite.updateOne(mine(me, id), { $set: { status: "REVOKED" } });
  if (r.matchedCount === 0) throw new AuthError(404, "NOT_FOUND", "Invite not found.");
  return { revoked: true };
}

export async function renewInvite(me: Me, origin: string, id: string) {
  if (limited(`resend:${me.userId}`, 20, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");
  const invite = await Invite.findOne(mine(me, id));
  if (!invite) throw new AuthError(404, "NOT_FOUND", "Invite not found.");

  if (invite.status === "EXPIRED") {
    const s = await seatInfo(me.companyId);
    if (s.used + 1 > s.max) throw new AuthError(409, "NO_SEATS", "You have no seats left.");
    if (invite.role === "MANAGER" && s.managersUsed + 1 > s.maxManagers) throw new AuthError(409, "NO_MANAGER_SEATS", "Your plan has no manager seats left.");
  }
  const token = newToken(); // the old link stops working
  invite.tokenHash = hashToken(token);
  invite.expiresAt = expiryDate();
  invite.status = "PENDING";
  try { await invite.save(); }
  catch (e) {
    if ((e as { code?: number })?.code === 11000) throw new AuthError(409, "DUPLICATE", "This email already has another pending invite.");
    throw e;
  }
  return { id: String(invite._id), link: linkFor(baseUrl(origin), token), expiresAt: invite.expiresAt };
}