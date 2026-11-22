import mongoose, { Types } from "mongoose";

import AuthSession from "../../model/authSession.model";
import { AuthError } from "../auth/auth.errors";
import TeamMember from "../../model/TeamMember";
import Membership from "../../model/membership.model";
import connectDB from "../db";
import teamModel from "../../model/team.model";
import User from "../../model/user.model";
import departmentModel from "../../model/department.model";
import { limited } from "../rateLimit";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
type Me = { userId: string; companyId: string; role: Role };
type Id = Types.ObjectId;

const ONLINE_MS = 5 * 60_000;
const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const nf = (w = "Team") => new AuthError(404, "NOT_FOUND", `${w} not found.`);
const dup = (e: unknown) => (e as { code?: number })?.code === 11000;
const DUP = () => new AuthError(409, "DUPLICATE", "A team with this name already exists.", { name: "A team with this name already exists." });

type TeamDoc = { _id: Id; name: string; description?: string; departmentId?: Id | null; leadId?: Id | null; save: () => Promise<unknown> };

async function getTeam(me: Me, id: string) {
  if (!valid(id)) throw nf();
  const t = await teamModel.findOne({ _id: id, companyId: me.companyId, status: "ACTIVE" });
  if (!t) throw nf();
  return t as unknown as TeamDoc;
}

/* A manager edits a team they lead or belong to. Admins edit all. */
async function canEdit(me: Me, t: { _id: Id; leadId?: Id | null }) {
  if (me.role === "ADMIN") return true;
  if (me.role !== "MANAGER") return false;
  if (t.leadId && sid(t.leadId) === me.userId) return true;
  return !!(await TeamMember.exists({ companyId: me.companyId, teamId: t._id, userId: me.userId }));
}
async function requireEdit(me: Me, t: TeamDoc) {
  if (!(await canEdit(me, t))) throw new AuthError(403, "FORBIDDEN", "Only an admin, or a manager on this team, can do that.");
}
const adminOnly = (me: Me, what: string) => {
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", `Only an admin can ${what}.`);
};

async function activeMember(me: Me, userId: unknown) {
  if (!valid(userId)) throw nf("Person");
  const m = await Membership.findOne({ companyId: me.companyId, userId, status: "ACTIVE" });
  if (!m) throw nf("Person");
  return m;
}
async function staffMember(me: Me, userId: unknown) {
  const m = await activeMember(me, userId);
  if (m.role === "EMPLOYEE") throw bad("Only an admin or manager can lead a team.", "leadId");
  return m;
}
const addToTeam = (me: Me, teamId: Id, m: { userId: Id; jobTitle?: string }) =>
  TeamMember.updateOne(
    { companyId: me.companyId, teamId, userId: m.userId },
    { $setOnInsert: { companyId: me.companyId, teamId, userId: m.userId, jobTitle: m.jobTitle ?? "" } },
    { upsert: true },
  );

/* Projects are isolated here so one function changes when your Project model is known */
async function projectsFor(me: Me, teamId: Id) {
  const Project = mongoose.models.Project;
  if (!Project) return [] as { id: string; name: string; status: string }[];
  try {
    const f: Record<string, unknown> = { companyId: me.companyId, teamIds: teamId };
    if (me.role !== "ADMIN") f.visibility = { $ne: "PRIVATE" };
    const rows = await Project.find(f).select("name status").sort({ name: 1 }).limit(30).lean<{ _id: Id; name: string; status?: string }[]>();
    return rows.map((p) => ({ id: sid(p._id), name: p.name, status: p.status ?? "" }));
  } catch {
    return [];
  }
}

const onlineSet = async (userIds: Id[]) =>
  new Set((await AuthSession.distinct("userId", { userId: { $in: userIds }, lastUsedAt: { $gt: new Date(Date.now() - ONLINE_MS) } })).map(sid));

/* ---------------------------------------------------------------
   LIST
---------------------------------------------------------------- */
export async function listTeams(me: Me) {
  await connectDB();
  const cid = me.companyId;
  const teams = await teamModel.find({ companyId: cid, status: "ACTIVE" }).sort({ name: 1 }).collation({ locale: "en", strength: 2 })
    .select("name description departmentId leadId").lean<{ _id: Id; name: string; description?: string; departmentId?: Id | null; leadId?: Id | null }[]>();

  const tms = teams.length ? await TeamMember.find({ companyId: cid, teamId: { $in: teams.map((t) => t._id) } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>() : [];
  const ids = Array.from(new Set([...tms.map((t) => sid(t.userId)), ...teams.filter((t) => t.leadId).map((t) => sid(t.leadId))]));

  const [ms, users, depts, online] = await Promise.all([
    Membership.find({ companyId: cid, userId: { $in: ids }, status: "ACTIVE" }).select("userId role").lean<{ userId: Id; role: Role }[]>(),
    User.find({ _id: { $in: ids } }).select("name").lean<{ _id: Id; name: string }[]>(),
    departmentModel.find({ companyId: cid }).select("name headId").sort({ name: 1 }).lean<{ _id: Id; name: string; headId?: Id | null }[]>(),
    onlineSet(ids as unknown as Id[]),
  ]);
  const active = new Set(ms.map((m) => sid(m.userId)));
  const nameOf = new Map(users.map((u) => [sid(u._id), u.name]));
  const deptName = new Map(depts.map((d) => [sid(d._id), d.name]));

  const rows = await Promise.all(
    teams.map(async (t) => {
      const members = tms.filter((x) => sid(x.teamId) === sid(t._id) && active.has(sid(x.userId))).map((x) => sid(x.userId));
      return {
        id: sid(t._id),
        name: t.name,
        description: t.description ?? "",
        departmentId: t.departmentId ? sid(t.departmentId) : null,
        departmentName: t.departmentId ? deptName.get(sid(t.departmentId)) ?? null : null,
        leadId: t.leadId ? sid(t.leadId) : null,
        leadName: t.leadId ? nameOf.get(sid(t.leadId)) ?? null : null,
        memberCount: members.length,
        memberNames: members.slice(0, 5).map((u) => nameOf.get(u) ?? "?"),
        online: members.filter((u) => online.has(u)).length,
        canEdit: await canEdit(me, t),
      };
    }),
  );

  // Who may be chosen where, by role
  const departments = me.role === "ADMIN" ? depts : me.role === "MANAGER" ? depts.filter((d) => d.headId && sid(d.headId) === me.userId) : [];
  const leads = me.role === "ADMIN"
    ? await (async () => {
        const staff = await Membership.find({ companyId: cid, status: "ACTIVE", role: { $in: ["ADMIN", "MANAGER"] } }).select("userId").lean<{ userId: Id }[]>();
        const us = await User.find({ _id: { $in: staff.map((s) => s.userId) } }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>();
        return us.map((u) => ({ id: sid(u._id), name: u.name }));
      })()
    : [];

  return {
    meId: me.userId,
    meRole: me.role,
    canCreate: me.role !== "EMPLOYEE",
    teams: rows,
    allDepartments: depts.map((d) => ({ id: sid(d._id), name: d.name })),
    createDepartments: departments.map((d) => ({ id: sid(d._id), name: d.name })),
    leads,
  };
}

/* ---------------------------------------------------------------
   DETAIL
---------------------------------------------------------------- */
export async function teamDetail(me: Me, id: string) {
  await connectDB();
  const t = await getTeam(me, id);
  const cid = me.companyId;

  const tms = await TeamMember.find({ companyId: cid, teamId: t._id }).select("userId").lean<{ userId: Id }[]>();
  const ids = tms.map((x) => sid(x.userId));
  const [ms, users, dept, online, editable] = await Promise.all([
    Membership.find({ companyId: cid, userId: { $in: ids }, status: "ACTIVE" }).select("userId role jobTitle departmentId").lean<{ userId: Id; role: Role; jobTitle?: string; departmentId?: Id | null }[]>(),
    User.find({ _id: { $in: ids } }).select("name").lean<{ _id: Id; name: string }[]>(),
    t.departmentId ? departmentModel.findOne({ _id: t.departmentId, companyId: cid }).select("name").lean<{ name: string }>() : Promise.resolve(null),
    onlineSet(ids as unknown as Id[]),
    canEdit(me, t),
  ]);
  const nameOf = new Map(users.map((u) => [sid(u._id), u.name]));

  const members = ms
    .map((m) => ({
      id: sid(m.userId), name: nameOf.get(sid(m.userId)) ?? "Unknown", jobTitle: m.jobTitle ?? "", role: m.role,
      online: online.has(sid(m.userId)), isLead: !!t.leadId && sid(t.leadId) === sid(m.userId),
    }))
    .sort((a, b) => Number(b.isLead) - Number(a.isLead) || a.name.localeCompare(b.name));

  // People who could be added (only shown to people who may add them)
  let available: { id: string; name: string; jobTitle: string }[] = [];
  if (editable) {
    const inTeam = new Set(ids);
    const all = await Membership.find({ companyId: cid, status: "ACTIVE" }).select("userId jobTitle").lean<{ userId: Id; jobTitle?: string }[]>();
    const rest = all.filter((m) => !inTeam.has(sid(m.userId)));
    const us = await User.find({ _id: { $in: rest.map((m) => m.userId) } }).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>();
    const title = new Map(rest.map((m) => [sid(m.userId), m.jobTitle ?? ""]));
    available = us.map((u) => ({ id: sid(u._id), name: u.name, jobTitle: title.get(sid(u._id)) ?? "" }));
  }

  return {
    id: sid(t._id),
    name: t.name,
    description: t.description ?? "",
    department: dept && t.departmentId ? { id: sid(t.departmentId), name: dept.name } : null,
    leadId: t.leadId ? sid(t.leadId) : null,
    members,
    available,
    projects: await projectsFor(me, t._id),
    canEdit: editable,
    canAdmin: me.role === "ADMIN", // department, lead, archive
  };
}

/* ---------------------------------------------------------------
   CREATE
---------------------------------------------------------------- */
export async function createTeam(me: Me, body: Record<string, unknown>) {
  await connectDB();
  if (me.role === "EMPLOYEE") throw new AuthError(403, "FORBIDDEN", "Only admins and managers can create teams.");
  if (limited(`team:${me.userId}`, 20, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");

  const name = clean(body.name, 60);
  if (name.length < 2) throw bad("Enter a team name of at least 2 characters.", "name");

  let departmentId: Id | null = null;
  if (body.departmentId) {
    if (!valid(body.departmentId)) throw bad("Invalid department.", "departmentId");
    const d = await departmentModel.findOne({ _id: body.departmentId, companyId: me.companyId }).select("headId");
    if (!d) throw nf("Department");
    if (me.role === "MANAGER" && !(d.headId && sid(d.headId) === me.userId)) {
      throw new AuthError(403, "FORBIDDEN", "You can only create teams in a department you head.");
    }
    departmentId = d._id;
  }

  // Managers lead what they create. Admins may pick a lead, or leave it empty.
  const lead = me.role === "MANAGER" ? await staffMember(me, me.userId) : body.leadId ? await staffMember(me, body.leadId) : null;

  let team;
  try {
    team = await teamModel.create({
      companyId: me.companyId, name, description: clean(body.description, 200), departmentId,
      leadId: lead ? lead.userId : null, status: "ACTIVE", createdBy: me.userId,
    });
  } catch (e) {
    if (dup(e)) throw DUP();
    throw e;
  }
  if (lead) await addToTeam(me, team._id, lead);
  return { id: sid(team._id) };
}

/* ---------------------------------------------------------------
   UPDATE
---------------------------------------------------------------- */
export async function updateTeam(me: Me, id: string, body: Record<string, unknown>) {
  await connectDB();
  const t = await getTeam(me, id);
  await requireEdit(me, t);

  if (body.name !== undefined) {
    const name = clean(body.name, 60);
    if (name.length < 2) throw bad("Enter a team name of at least 2 characters.", "name");
    t.name = name;
  }
  if (body.description !== undefined) t.description = clean(body.description, 200);

  if (body.departmentId !== undefined) {
    const next = body.departmentId ? sid(body.departmentId) : null;
    if (next !== (t.departmentId ? sid(t.departmentId) : null)) {
      adminOnly(me, "move a team to another department");
      if (next) {
        if (!valid(next) || !(await departmentModel.exists({ _id: next, companyId: me.companyId }))) throw nf("Department");
        t.departmentId = new Types.ObjectId(next);
      } else t.departmentId = null;
    }
  }

  if (body.leadId !== undefined) {
    const next = body.leadId ? sid(body.leadId) : null;
    if (next !== (t.leadId ? sid(t.leadId) : null)) {
      adminOnly(me, "change the team lead");
      if (next) {
        const lead = await staffMember(me, next);
        await addToTeam(me, t._id, lead);
        t.leadId = lead.userId;
      } else t.leadId = null;
    }
  }
  try {
    await t.save();
  } catch (e) {
    if (dup(e)) throw DUP();
    throw e;
  }
  return { id: sid(t._id) };
}

/* ---------------------------------------------------------------
   ARCHIVE (admin). History stays, the team leaves every list.
---------------------------------------------------------------- */
export async function archiveTeam(me: Me, id: string) {
  await connectDB();
  adminOnly(me, "archive a team");
  const t = await getTeam(me, id);
  await teamModel.updateOne({ _id: t._id, companyId: me.companyId }, { $set: { status: "ARCHIVED" } });
  return { archived: true };
}

/* ---------------------------------------------------------------
   MEMBERS
---------------------------------------------------------------- */
export async function addMember(me: Me, id: string, userId: unknown) {
  await connectDB();
  const t = await getTeam(me, id);
  await requireEdit(me, t);
  await addToTeam(me, t._id, await activeMember(me, userId));
  return { added: true };
}

export async function removeMember(me: Me, id: string, userId: string) {
  await connectDB();
  const t = await getTeam(me, id);
  await requireEdit(me, t);
  if (!valid(userId)) throw nf("Person");
  if (t.leadId && sid(t.leadId) === userId) {
    adminOnly(me, "remove the team lead");
    t.leadId = null;
    await t.save();
  }
  await TeamMember.deleteOne({ companyId: me.companyId, teamId: t._id, userId });
  return { removed: true };
}