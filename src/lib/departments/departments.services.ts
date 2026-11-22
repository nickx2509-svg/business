import mongoose, { Types } from "mongoose";

import Membership from "../../model/membership.model";
import User from "../../model/user.model";
import Team from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import { AuthError } from "../auth/auth.errors";
import departmentModel from "../../model/department.model";
import connectDB from "../db";
import { limited } from "../rateLimit";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
type Me = { userId: string; companyId: string; role: Role };
type Id = Types.ObjectId;

const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const notFound = (what = "Department") => new AuthError(404, "NOT_FOUND", `${what} not found.`);
const bad = (m: string, field?: string) => new AuthError(400, "VALIDATION_ERROR", m, field ? { [field]: m } : undefined);
const dup = (e: unknown) => (e as { code?: number })?.code === 11000;
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");

type DeptDoc = { _id: Id; headId?: Id | null; name: string; description?: string; save: () => Promise<unknown> };

async function getDept(me: Me, id: string) {
  if (!valid(id)) throw notFound();
  const d = await departmentModel.findOne({ _id: id, companyId: me.companyId });
  if (!d) throw notFound();
  return d as unknown as DeptDoc;
}

const canEdit = (me: Me, d: DeptDoc) => me.role === "ADMIN" || (me.role === "MANAGER" && !!d.headId && sid(d.headId) === me.userId);
function requireEdit(me: Me, d: DeptDoc) {
  if (!canEdit(me, d)) throw new AuthError(403, "FORBIDDEN", "Only an admin or this department's head can do that.");
}
const adminOnly = (me: Me, what: string) => {
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", `Only an admin can ${what}.`);
};

async function activeMember(me: Me, userId: unknown) {
  if (!valid(userId)) throw notFound("Person");
  const m = await Membership.findOne({ companyId: me.companyId, userId, status: "ACTIVE" });
  if (!m) throw notFound("Person");
  return m;
}

/* The one place a person changes department.
   Leaving a department also leaves its teams and its head role. */
async function placePerson(companyId: string, m: { userId: Id; departmentId?: Id | null; save: () => Promise<unknown> }, target: Id | null) {
  const old = m.departmentId ? sid(m.departmentId) : null;
  if (old === (target ? sid(target) : null)) return;
  if (old) {
    const oldTeams = await Team.find({ companyId, departmentId: old }).distinct("_id");
    await TeamMember.deleteMany({ companyId, userId: m.userId, teamId: { $in: oldTeams } });
    await departmentModel.updateOne({ _id: old, companyId, headId: m.userId }, { $set: { headId: null } });
  }
  m.departmentId = target;
  await m.save();
}

/* ------------------------------------------------------------------
   Projects connected to a department (isolated so it is easy to change)
------------------------------------------------------------------- */
async function projectsFor(me: Me, deptId: string, teamIds: Id[]) {
  const Project = mongoose.models.Project;
  if (!Project) return [] as { id: string; name: string; status: string }[];
  try {
    const filter: Record<string, unknown> = {
      companyId: me.companyId,
      $or: [{ departmentId: deptId }, { teamIds: { $in: teamIds } }],
    };
    // Until the Projects module has membership rules, only admins see private projects
    if (me.role !== "ADMIN") filter.visibility = { $ne: "PRIVATE" };
    const rows = await Project.find(filter).select("name status").sort({ name: 1 }).limit(50).lean<{ _id: Id; name: string; status?: string }[]>();
    return rows.map((p) => ({ id: sid(p._id), name: p.name, status: p.status ?? "" }));
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------
   LIST: the rail, plus a people picker for admins and managers
------------------------------------------------------------------- */
export async function listDepartments(me: Me) {
  await connectDB();
  const cid = me.companyId;

  const [depts, ms, teams] = await Promise.all([
    departmentModel.find({ companyId: cid }).select("name description headId").sort({ name: 1 }).collation({ locale: "en", strength: 2 })
      .lean<{ _id: Id; name: string; description?: string; headId?: Id | null }[]>(),
    Membership.find({ companyId: cid, status: "ACTIVE" }).select("userId role jobTitle departmentId")
      .lean<{ userId: Id; role: Role; jobTitle?: string; departmentId?: Id | null }[]>(),
    Team.find({ companyId: cid, status: "ACTIVE" }).select("departmentId").lean<{ _id: Id; departmentId?: Id | null }[]>(),
  ]);

  const tms = teams.length
    ? await TeamMember.find({ companyId: cid, teamId: { $in: teams.map((t) => t._id) } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>()
    : [];

  const deptIds = new Set(depts.map((d) => sid(d._id)));
  const deptOf = new Map(ms.map((m) => [sid(m.userId), m.departmentId && deptIds.has(sid(m.departmentId)) ? sid(m.departmentId) : null]));
  const teamDept = new Map(teams.map((t) => [sid(t._id), t.departmentId ? sid(t.departmentId) : null]));

  // A person is "in a team" when they are in a team of their own department
  const inOwnTeam = new Set<string>();
  for (const tm of tms) {
    const td = teamDept.get(sid(tm.teamId));
    if (td && deptOf.get(sid(tm.userId)) === td) inOwnTeam.add(sid(tm.userId));
  }

  const users = await User.find({ _id: { $in: ms.map((m) => m.userId) } }).select("name").lean<{ _id: Id; name: string }[]>();
  const nameOf = new Map(users.map((u) => [sid(u._id), u.name]));

  const rows = depts.map((d) => {
    const id = sid(d._id);
    const members = ms.filter((m) => deptOf.get(sid(m.userId)) === id);
    return {
      id,
      name: d.name,
      description: d.description ?? "",
      headId: d.headId ? sid(d.headId) : null,
      headName: d.headId ? nameOf.get(sid(d.headId)) ?? null : null,
      people: members.length,
      teams: teams.filter((t) => t.departmentId && sid(t.departmentId) === id).length,
      direct: members.filter((m) => !inOwnTeam.has(sid(m.userId))).length,
      canEdit: canEdit(me, d as unknown as DeptDoc),
    };
  });

  // Employees get no people list (they cannot move anyone)
  const people = me.role === "EMPLOYEE" ? [] : ms.map((m) => ({
    id: sid(m.userId),
    name: nameOf.get(sid(m.userId)) ?? "Unknown",
    jobTitle: m.jobTitle ?? "",
    role: m.role,
    departmentId: deptOf.get(sid(m.userId)) ?? null,
  }));

  return { meId: me.userId, meRole: me.role, canCreate: me.role === "ADMIN", departments: rows, people };
}

/* ------------------------------------------------------------------
   DETAIL: head, teams with members, direct members, projects
------------------------------------------------------------------- */
export async function departmentDetail(me: Me, id: string) {
  await connectDB();
  const d = await getDept(me, id);
  const cid = me.companyId;

  const teams = await Team.find({ companyId: cid, departmentId: d._id, status: "ACTIVE" }).select("name description").sort({ name: 1 })
    .lean<{ _id: Id; name: string; description?: string }[]>();
  const tms = teams.length
    ? await TeamMember.find({ companyId: cid, teamId: { $in: teams.map((t) => t._id) } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>()
    : [];
  const deptMs = await Membership.find({ companyId: cid, departmentId: d._id, status: "ACTIVE" }).select("userId").lean<{ userId: Id }[]>();

  const wanted = Array.from(new Set([...deptMs.map((m) => sid(m.userId)), ...tms.map((t) => sid(t.userId)), ...(d.headId ? [sid(d.headId)] : [])]));
  const [ms, users] = await Promise.all([
    Membership.find({ companyId: cid, userId: { $in: wanted }, status: "ACTIVE" }).select("userId role jobTitle departmentId").lean<{ userId: Id; role: Role; jobTitle?: string; departmentId?: Id | null }[]>(),
    User.find({ _id: { $in: wanted } }).select("name").lean<{ _id: Id; name: string }[]>(),
  ]);
  const nameOf = new Map(users.map((u) => [sid(u._id), u.name]));
  const person = (uid: string) => {
    const m = ms.find((x) => sid(x.userId) === uid);
    return m ? { id: uid, name: nameOf.get(uid) ?? "Unknown", jobTitle: m.jobTitle ?? "", role: m.role, departmentId: m.departmentId ? sid(m.departmentId) : null } : null;
  };
  type P = NonNullable<ReturnType<typeof person>>;
  const nn = (p: P | null): p is P => !!p;

  const teamRows = teams.map((t) => ({
    id: sid(t._id),
    name: t.name,
    description: t.description ?? "",
    members: tms.filter((x) => sid(x.teamId) === sid(t._id)).map((x) => person(sid(x.userId))).filter(nn),
  }));
  const inTeam = new Set(teamRows.flatMap((t) => t.members.map((m) => m.id)));
  const direct = deptMs.map((m) => person(sid(m.userId))).filter(nn).filter((p) => !inTeam.has(p.id));
  const peopleCount = deptMs.length;

  return {
    id: sid(d._id),
    name: d.name,
    description: d.description ?? "",
    head: d.headId ? person(sid(d.headId)) : null,
    canEdit: canEdit(me, d),
    canRename: me.role === "ADMIN",
    teams: teamRows,
    direct,
    projects: await projectsFor(me, sid(d._id), teams.map((t) => t._id)),
    stats: { people: peopleCount, teams: teamRows.length, direct: direct.length },
  };
}

/* ------------------------------------------------------------------
   CREATE (admin)
------------------------------------------------------------------- */
async function checkHead(me: Me, headId: unknown) {
  const m = await activeMember(me, headId);
  if (m.role === "EMPLOYEE") throw bad("Only an admin or manager can lead a department.", "headId");
  return m;
}

export async function createDepartment(me: Me, body: Record<string, unknown>) {
  await connectDB();
  adminOnly(me, "create departments");
  if (limited(`dept:${me.userId}`, 20, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");

  const name = clean(body.name, 50);
  if (name.length < 2) throw bad("Enter a name of at least 2 characters.", "name");
  const description = clean(body.description, 200);
  const head = body.headId ? await checkHead(me, body.headId) : null;

  let dept: DeptDoc & { _id: Id };
  try {
    dept = (await departmentModel.create({ companyId: me.companyId, name, description, headId: null })) as unknown as DeptDoc & { _id: Id };
  } catch (e) {
    if (dup(e)) throw new AuthError(409, "DUPLICATE", "A department with this name already exists.", { name: "A department with this name already exists." });
    throw e;
  }
  if (head) {
    await placePerson(me.companyId, head, dept._id);
    dept.headId = head.userId;
    await dept.save();
  }
  return { id: sid(dept._id) };
}

/* ------------------------------------------------------------------
   UPDATE: admin does everything. A head may change the description.
------------------------------------------------------------------- */
export async function updateDepartment(me: Me, id: string, body: Record<string, unknown>) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);

  if (body.name !== undefined) {
    const name = clean(body.name, 50);
    if (name.length < 2) throw bad("Enter a name of at least 2 characters.", "name");
    if (name !== d.name) { adminOnly(me, "rename a department"); d.name = name; }
  }
  if (body.description !== undefined) d.description = clean(body.description, 200);

  if (body.headId !== undefined) {
    const next = body.headId ? sid(body.headId) : null;
    if (next !== (d.headId ? sid(d.headId) : null)) {
      adminOnly(me, "change the department head");
      if (next) {
        const head = await checkHead(me, next);
        await placePerson(me.companyId, head, d._id);
        d.headId = head.userId;
      } else {
        d.headId = null;
      }
    }
  }
  try {
    await d.save();
  } catch (e) {
    if (dup(e)) throw new AuthError(409, "DUPLICATE", "A department with this name already exists.", { name: "A department with this name already exists." });
    throw e;
  }
  return { id: sid(d._id) };
}

/* ------------------------------------------------------------------
   DELETE (admin, only when empty)
------------------------------------------------------------------- */
export async function deleteDepartment(me: Me, id: string) {
  await connectDB();
  adminOnly(me, "delete departments");
  const d = await getDept(me, id);

  const [teams, people] = await Promise.all([
    Team.countDocuments({ companyId: me.companyId, departmentId: d._id, status: "ACTIVE" }),
    Membership.countDocuments({ companyId: me.companyId, departmentId: d._id, status: "ACTIVE" }),
  ]);
  if (teams > 0 || people > 0) throw new AuthError(409, "NOT_EMPTY", "Move its people and remove its teams first.");

  await Membership.updateMany({ companyId: me.companyId, departmentId: d._id }, { $set: { departmentId: null } }); // inactive leftovers
  await Team.updateMany({ companyId: me.companyId, departmentId: d._id }, { $set: { departmentId: null } });
  await departmentModel.deleteOne({ _id: d._id, companyId: me.companyId });
  return { deleted: true };
}

/* ------------------------------------------------------------------
   PEOPLE IN THE DEPARTMENT
------------------------------------------------------------------- */
export async function addPerson(me: Me, id: string, userId: unknown) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);
  const m = await activeMember(me, userId);

  if (m.departmentId && sid(m.departmentId) === sid(d._id)) return { added: true };
  if (m.departmentId && me.role !== "ADMIN") {
    throw new AuthError(403, "FORBIDDEN", "Only an admin can move someone out of another department.");
  }
  await placePerson(me.companyId, m, d._id);
  return { added: true };
}

export async function removePerson(me: Me, id: string, userId: string) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);
  if (!valid(userId)) throw notFound("Person");
  const m = await Membership.findOne({ companyId: me.companyId, userId, departmentId: d._id });
  if (!m) throw notFound("Person");
  if (d.headId && sid(d.headId) === userId && me.role !== "ADMIN") {
    throw new AuthError(403, "FORBIDDEN", "Only an admin can remove the department head.");
  }
  await placePerson(me.companyId, m, null);
  return { removed: true };
}

/* ------------------------------------------------------------------
   TEAMS INSIDE THE DEPARTMENT
------------------------------------------------------------------- */
export async function createTeam(me: Me, id: string, body: Record<string, unknown>) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);
  const name = clean(body.name, 60);
  if (name.length < 2) throw bad("Enter a team name of at least 2 characters.", "name");

  const exists = await Team.findOne({ companyId: me.companyId, departmentId: d._id, name }).collation({ locale: "en", strength: 2 }).select("_id");
  if (exists) throw new AuthError(409, "DUPLICATE", "This department already has a team with that name.", { name: "This department already has a team with that name." });

  const t = await Team.create({
    companyId: me.companyId, departmentId: d._id, name,
    description: clean(body.description, 200), status: "ACTIVE", createdBy: me.userId,
  });
  return { id: sid(t._id) };
}

async function teamOf(me: Me, d: DeptDoc, teamId: string) {
  if (!valid(teamId)) throw notFound("Team");
  const t = await Team.findOne({ _id: teamId, companyId: me.companyId, departmentId: d._id, status: "ACTIVE" }).select("_id");
  if (!t) throw notFound("Team");
  return t;
}

export async function addTeamMember(me: Me, id: string, teamId: string, userId: unknown) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);
  const t = await teamOf(me, d, teamId);
  const m = await activeMember(me, userId);
  await TeamMember.updateOne(
    { companyId: me.companyId, teamId: t._id, userId: m.userId },
    { $setOnInsert: { companyId: me.companyId, teamId: t._id, userId: m.userId, jobTitle: m.jobTitle ?? "" } },
    { upsert: true },
  );
  return { added: true };
}

export async function removeTeamMember(me: Me, id: string, teamId: string, userId: string) {
  await connectDB();
  const d = await getDept(me, id);
  requireEdit(me, d);
  const t = await teamOf(me, d, teamId);
  if (!valid(userId)) throw notFound("Person");
  await TeamMember.deleteOne({ companyId: me.companyId, teamId: t._id, userId });
  return { removed: true };
}