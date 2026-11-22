import { Types } from "mongoose";

import { AuthError } from "../../lib/auth/auth.errors";
import { seatInfo } from "../../lib/invites";
import Membership from "../../model/membership.model";
import User from "../../model/user.model";
import Team from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import Department from "../../model/department.model";
import AuthSession from "../../model/authSession.model";
import Company from "../../model/company.model"
import connectDB from "../db";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
type Me = { userId: string; companyId: string; role: Role };

const ONLINE_MS = 5 * 60_000;
const ROLES: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];
const id = (v: unknown) => String(v);

/* ---------------------------------------------------------------
   LIST: everything the People page needs, in one request
---------------------------------------------------------------- */
export async function listPeople(me: Me) {
  await connectDB();

  // Employees never see deactivated people
  const statuses = me.role === "ADMIN" ? ["ACTIVE", "INACTIVE"] : ["ACTIVE"];
  const ms = await Membership.find({ companyId: me.companyId, status: { $in: statuses } })
    .select("userId role status jobTitle departmentId createdAt")
    .lean<{ userId: Types.ObjectId; role: Role; status: string; jobTitle?: string; departmentId?: Types.ObjectId | null; createdAt?: Date }[]>();

  const userIds = ms.map((m) => m.userId);

  const [users, lastSeen, tms, teams, departments] = await Promise.all([
    User.find({ _id: { $in: userIds } }).select("name email image").lean<{ _id: Types.ObjectId; name: string; email: string; image?: string }[]>(),
    AuthSession.aggregate<{ _id: Types.ObjectId; last: Date }>([
      { $match: { userId: { $in: userIds } } },
      { $group: { _id: "$userId", last: { $max: "$lastUsedAt" } } },
    ]),
    TeamMember.find({ companyId: me.companyId, userId: { $in: userIds } }).select("teamId userId").lean<{ teamId: Types.ObjectId; userId: Types.ObjectId }[]>(),
    Team.find({ companyId: me.companyId, status: "ACTIVE" }).select("name departmentId").sort({ name: 1 }).lean<{ _id: Types.ObjectId; name: string; departmentId?: Types.ObjectId | null }[]>(),
    Department.find({ companyId: me.companyId }).select("name").sort({ name: 1 }).lean<{ _id: Types.ObjectId; name: string }[]>(),
  ]);

  const activeTeamIds = new Set(teams.map((t) => id(t._id)));
  const userMap = new Map(users.map((u) => [id(u._id), u]));
  const seenMap = new Map(lastSeen.map((s) => [id(s._id), s.last]));
  const teamsByUser = new Map<string, string[]>();
  for (const t of tms) {
    if (!activeTeamIds.has(id(t.teamId))) continue;
    const k = id(t.userId);
    teamsByUser.set(k, [...(teamsByUser.get(k) ?? []), id(t.teamId)]);
  }

  const now = Date.now();
  const people = ms
    .map((m) => {
      const u = userMap.get(id(m.userId));
      if (!u) return null;
      const seen = seenMap.get(id(m.userId));
      return {
        id: id(m.userId),
        name: u.name,
        email: u.email,
        image: u.image ?? null,
        role: m.role,
        status: m.status as "ACTIVE" | "INACTIVE",
        jobTitle: m.jobTitle ?? "",
        departmentId: m.departmentId ? id(m.departmentId) : null,
        joinedAt: m.createdAt ?? null,
        lastActiveAt: seen ?? null,
        online: !!seen && now - seen.getTime() < ONLINE_MS,
        teamIds: teamsByUser.get(id(m.userId)) ?? [],
      };
    })
    .filter((p): p is NonNullable<typeof p> => !!p);

  // Seat numbers are for admins and managers only
  let seats: { used: number; max: number } | null = null;
  if (me.role !== "EMPLOYEE") {
    const s = await seatInfo(me.companyId);
    seats = { used: s.used, max: s.max };
  }

  return {
    meId: me.userId,
    meRole: me.role,
    people,
    teams: teams.map((t) => ({ id: id(t._id), name: t.name, departmentId: t.departmentId ? id(t.departmentId) : null })),
    departments: departments.map((d) => ({ id: id(d._id), name: d.name })),
    seats,
  };
}

/* ---------------------------------------------------------------
   Find a member of THIS company. A person in another company
   looks exactly like a person who does not exist.
---------------------------------------------------------------- */
async function findMember(me: Me, personId: string) {
  if (!Types.ObjectId.isValid(personId)) throw new AuthError(404, "NOT_FOUND", "Person not found.");
  const m = await Membership.findOne({ companyId: me.companyId, userId: personId, status: { $in: ["ACTIVE", "INACTIVE"] } });
  if (!m) throw new AuthError(404, "NOT_FOUND", "Person not found.");
  return m;
}

const activeAdmins = (companyId: string) => Membership.countDocuments({ companyId, status: "ACTIVE", role: "ADMIN" });

/* ---------------------------------------------------------------
   Change role and/or position (admin only, checked by the route)
---------------------------------------------------------------- */
export async function updateMember(me: Me, personId: string, body: { role?: unknown; jobTitle?: unknown }) {
  await connectDB();
  const m = await findMember(me, personId);

  if (body.role !== undefined) {
    if (typeof body.role !== "string" || !ROLES.includes(body.role as Role)) {
      throw new AuthError(400, "VALIDATION_ERROR", "Choose a valid role.");
    }
    const next = body.role as Role;
    if (next !== m.role) {
      if (personId === me.userId) throw new AuthError(403, "FORBIDDEN", "You cannot change your own role.");
      if (m.status !== "ACTIVE") throw new AuthError(409, "INACTIVE", "Reactivate this person before changing their role.");

      if (m.role === "ADMIN" && (await activeAdmins(me.companyId)) <= 1) {
        throw new AuthError(409, "LAST_ADMIN", "This is the only admin. Make someone else an admin first.");
      }
      if (next === "MANAGER") {
        const company = await Company.findById(me.companyId).select("maxManagers").lean<{ maxManagers?: number }>();
        const managers = await Membership.countDocuments({ companyId: me.companyId, status: "ACTIVE", role: "MANAGER" });
        if (managers >= (company?.maxManagers ?? 1)) {
          throw new AuthError(409, "NO_MANAGER_SEATS", "Your plan has no manager seats left.");
        }
      }
      m.role = next;
    }
  }

  if (body.jobTitle !== undefined) {
    if (typeof body.jobTitle !== "string") throw new AuthError(400, "VALIDATION_ERROR", "Invalid position.");
    m.jobTitle = body.jobTitle.trim().replace(/\s+/g, " ").slice(0, 60);
  }

  await m.save();
  return { id: personId, role: m.role as Role, jobTitle: (m.jobTitle ?? "") as string };
}

/* ---------------------------------------------------------------
   Deactivate and reactivate. History stays. Access ends at once,
   because every request re-reads the membership from the database.
---------------------------------------------------------------- */
export async function setMemberStatus(me: Me, personId: string, status: unknown) {
  await connectDB();
  if (status !== "ACTIVE" && status !== "INACTIVE") throw new AuthError(400, "VALIDATION_ERROR", "Invalid status.");
  const m = await findMember(me, personId);
  if (m.status === status) return { id: personId, status };

  if (status === "INACTIVE") {
    if (personId === me.userId) throw new AuthError(403, "FORBIDDEN", "You cannot deactivate yourself.");
    if (m.role === "ADMIN" && (await activeAdmins(me.companyId)) <= 1) {
      throw new AuthError(409, "LAST_ADMIN", "This is the only admin. Make someone else an admin first.");
    }
  } else {
    const s = await seatInfo(me.companyId); // active members plus waiting invites
    if (s.used + 1 > s.max) throw new AuthError(409, "NO_SEATS", "You have no seats left. Upgrade your plan first.");
    if (m.role === "MANAGER" && s.managersUsed + 1 > s.maxManagers) {
      throw new AuthError(409, "NO_MANAGER_SEATS", "Your plan has no manager seats left.");
    }
  }

  m.status = status;
  await m.save();
  return { id: personId, status: status as "ACTIVE" | "INACTIVE" };
}

/* ---------------------------------------------------------------
   One person's detail. Same company rule: another company's
   person looks like a person who does not exist.
---------------------------------------------------------------- */
export async function personDetail(me: Me, personId: string) {
  await connectDB();
  if (!Types.ObjectId.isValid(personId)) throw new AuthError(404, "NOT_FOUND", "Person not found.");

  const statuses = me.role === "ADMIN" ? ["ACTIVE", "INACTIVE"] : ["ACTIVE"];
  const m = await Membership.findOne({ companyId: me.companyId, userId: personId, status: { $in: statuses } })
    .select("role status jobTitle departmentId createdAt")
    .lean<{ role: Role; status: string; jobTitle?: string; departmentId?: Types.ObjectId | null; createdAt?: Date }>();
  if (!m) throw new AuthError(404, "NOT_FOUND", "Person not found.");

  const [u, tms, dept, seen] = await Promise.all([
    User.findById(personId).select("name email image").lean<{ name: string; email: string; image?: string }>(),
    TeamMember.find({ companyId: me.companyId, userId: personId }).select("teamId").lean<{ teamId: Types.ObjectId }[]>(),
    m.departmentId ? Department.findOne({ _id: m.departmentId, companyId: me.companyId }).select("name").lean<{ name: string }>() : Promise.resolve(null),
    AuthSession.findOne({ userId: personId }).sort({ lastUsedAt: -1 }).select("lastUsedAt").lean<{ lastUsedAt: Date }>(),
  ]);
  if (!u) throw new AuthError(404, "NOT_FOUND", "Person not found.");

  const teams = await Team.find({ _id: { $in: tms.map((t) => t.teamId) }, companyId: me.companyId, status: "ACTIVE" })
    .select("name").lean<{ _id: Types.ObjectId; name: string }[]>();

  // Email is shown to staff only. Employees see name, position and teams.
  const staff = me.role !== "EMPLOYEE";
  return {
    id: personId,
    name: u.name,
    email: staff || personId === me.userId ? u.email : null,
    image: u.image ?? null,
    role: m.role,
    status: m.status as "ACTIVE" | "INACTIVE",
    jobTitle: m.jobTitle ?? "",
    department: dept ? { id: String(m.departmentId), name: dept.name } : null,
    teams: teams.map((t) => ({ id: String(t._id), name: t.name })),
    joinedAt: m.createdAt ?? null,
    lastActiveAt: seen?.lastUsedAt ?? null,
    online: !!seen && Date.now() - seen.lastUsedAt.getTime() < ONLINE_MS,
    openTasks: 0,      // filled when Tasks has a backend
    overdueTasks: 0,
    verified30: 0,
  };
}