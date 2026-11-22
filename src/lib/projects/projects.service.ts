import { Types } from "mongoose";

import { canManage, canContribute, getProject, isOwner, visibleFilter, type PDoc, type PMe } from "./projects.access";
import { healthOf, progressOf, scheduleOf } from "./projects.rules";
import { AuthError } from "../auth/auth.errors";
import taskModel from "../../model/task.model";
import { DONE } from "../tasks/tasks.rules";
import User from "../../model/user.model";
import teamModel from "../../model/team.model";
import TeamMember from "../../model/TeamMember";
import Membership from "../../model/membership.model";
import connectDB from "../db";
import projectModel from "../../model/project.model";
import { limited } from "../rateLimit";
import projectFileModel from "../../model/projectFile.model";

type Id = Types.ObjectId;
const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/[ \t]+/g, " ").slice(0, max) : "");
const bad = (m: string, f?: string) => new AuthError(400, "VALIDATION_ERROR", m, f ? { [f]: m } : undefined);
const nf = (w = "Project") => new AuthError(404, "NOT_FOUND", `${w} not found.`);
const STATUSES = ["PLANNING", "ACTIVE", "ON_HOLD", "COMPLETED"];

function parseDate(v: unknown, field: string): Date | null {
  if (v === null || v === undefined || v === "") return null;
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) throw bad("Choose a valid date.", field);
  const d = new Date(`${v}T12:00:00Z`);
  if (Number.isNaN(d.getTime()) || d.getFullYear() < 2000 || d.getFullYear() > 2100) throw bad("Choose a valid date.", field);
  return d;
}
const makeKey = (name: string) => name.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 3) || "PRJ";

/* One query counts the tasks of many projects */
async function stats(companyId: string, ids: Id[]) {
  if (!ids.length) return new Map<string, { total: number; done: number; review: number; overdue: number }>();
  const now = new Date();
  const rows = await taskModel.aggregate<{ _id: Id; total: number; done: number; review: number; overdue: number }>([
    { $match: { companyId: new Types.ObjectId(companyId), projectId: { $in: ids } } },
    {
      $group: {
        _id: "$projectId",
        total: { $sum: 1 },
        done: { $sum: { $cond: [{ $in: ["$status", DONE] }, 1, 0] } },
        review: { $sum: { $cond: [{ $eq: ["$status", "AWAITING_VERIFICATION"] }, 1, 0] } },
        overdue: { $sum: { $cond: [{ $and: [{ $ne: ["$dueAt", null] }, { $lt: ["$dueAt", now] }, { $not: [{ $in: ["$status", DONE] }] }] }, 1, 0] } },
      },
    },
  ]);
  return new Map(rows.map((r) => [sid(r._id), r]));
}

async function names(ids: unknown[]) {
  const u = await User.find({ _id: { $in: Array.from(new Set(ids.map(sid))) } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}

async function checkTeams(me: PMe, raw: unknown): Promise<Id[]> {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw) || raw.length > 10 || !raw.every(valid)) throw bad("Invalid teams.", "teamIds");
  const ids = Array.from(new Set(raw as string[]));
  if (!ids.length) return [];
  const teams = await teamModel.find({ _id: { $in: ids }, companyId: me.companyId, status: "ACTIVE" }).select("_id").lean<{ _id: Id }[]>();
  if (teams.length !== ids.length) throw nf("Team");
  if (me.role === "MANAGER") {
    const mine = (await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId")).map(sid);
    if (!ids.every((i) => mine.includes(i))) throw new AuthError(403, "FORBIDDEN", "You can only attach teams you belong to.");
  }
  return teams.map((t) => t._id);
}

async function activeStaff(me: PMe, userId: unknown) {
  if (!valid(userId)) throw nf("Person");
  const m = await Membership.findOne({ companyId: me.companyId, userId, status: "ACTIVE" }).select("userId role");
  if (!m) throw nf("Person");
  return m;
}

/* ------------------------------------------------------------------ LIST */
export async function listProjects(me: PMe) {
  await connectDB();
  const rows = await projectModel.find(visibleFilter(me)).sort({ dueAt: 1 }).limit(300).lean<(Omit<PDoc, "save">)[]>();
  const st = await stats(me.companyId, rows.map((r) => r._id));
  const nm = await names(rows.map((r) => r.ownerId));
  const now = Date.now();

  const projects = rows.map((p) => {
    const s = st.get(sid(p._id)) ?? { total: 0, done: 0, review: 0, overdue: 0 };
    const h = healthOf({ status: p.status, startAt: p.startAt, dueAt: p.dueAt, ...s }, now);
    return {
      id: sid(p._id), key: p.key, name: p.name, description: p.description, status: p.status, visibility: p.visibility,
      ownerId: sid(p.ownerId), ownerName: nm.get(sid(p.ownerId)) ?? "Unknown", startAt: p.startAt, dueAt: p.dueAt,
      memberCount: new Set([sid(p.ownerId), ...p.memberIds.map(sid)]).size,
      progress: progressOf(s.total, s.done), schedule: scheduleOf(p.startAt, p.dueAt, now),
      total: s.total, done: s.done, overdue: s.overdue, review: s.review, health: h.health, reason: h.reason,
      canEdit: me.role === "ADMIN" || (me.role === "MANAGER" && sid(p.ownerId) === me.userId),
    };
  });

  // What the create form may offer
  let teams: { id: string; name: string }[] = [];
  let owners: { id: string; name: string }[] = [];
  if (me.role !== "EMPLOYEE") {
    const tf: Record<string, unknown> = { companyId: me.companyId, status: "ACTIVE" };
    if (me.role === "MANAGER") tf._id = { $in: await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId") };
    teams = (await teamModel.find(tf).select("name").sort({ name: 1 }).lean<{ _id: Id; name: string }[]>()).map((t) => ({ id: sid(t._id), name: t.name }));
    if (me.role === "ADMIN") {
      const staff = await Membership.find({ companyId: me.companyId, status: "ACTIVE", role: { $in: ["ADMIN", "MANAGER"] } }).distinct("userId");
      const n = await names(staff);
      owners = staff.map((u) => ({ id: sid(u), name: n.get(sid(u)) ?? "Unknown" })).sort((a, b) => a.name.localeCompare(b.name));
    }
  }
  return { meId: me.userId, meRole: me.role, canCreate: me.role !== "EMPLOYEE", projects, options: { teams, owners } };
}

/* Projects the person may attach a task to (for the task form) */
export async function projectOptions(me: PMe) {
  await connectDB();
  const f = visibleFilter(me);
  const rows = await projectModel.find({ $and: [f, { status: { $in: ["PLANNING", "ACTIVE", "ON_HOLD"] } }, me.role === "ADMIN" ? {} : { $or: [{ ownerId: me.userId }, { memberIds: me.userId }] }] })
    .select("name key").sort({ name: 1 }).limit(100).lean<{ _id: Id; name: string; key: string }[]>();
  return { projects: rows.map((p) => ({ id: sid(p._id), name: p.name, key: p.key })) };
}

/* ---------------------------------------------------------------- CREATE */
export async function createProject(me: PMe, body: Record<string, unknown>) {
  await connectDB();
  if (me.role === "EMPLOYEE") throw new AuthError(403, "FORBIDDEN", "Only admins and managers can create projects.");
  if (limited(`project:${me.userId}`, 20, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Wait a minute.");

  const name = clean(body.name, 60);
  if (name.length < 2) throw bad("Enter a name of at least 2 characters.", "name");
  const today = new Date(`${new Date().toISOString().slice(0, 10)}T12:00:00Z`);
  const startAt = parseDate(body.startAt, "startAt") ?? today;
  const dueAt = parseDate(body.dueAt, "dueAt");
  if (!dueAt) throw bad("Choose a due date.", "dueAt");
  if (dueAt.getTime() <= startAt.getTime()) throw bad("The due date must be after the start date.", "dueAt");
  const visibility = body.visibility === "PRIVATE" ? "PRIVATE" : "COMPANY";

  const owner = me.role === "ADMIN" && body.ownerId ? await activeStaff(me, body.ownerId) : null;
  if (owner && owner.role === "EMPLOYEE") throw bad("Only an admin or manager can own a project.", "ownerId");
  const ownerId = owner ? owner.userId : new Types.ObjectId(me.userId);

  if (await projectModel.findOne({ companyId: me.companyId, status: { $ne: "ARCHIVED" }, name }).collation({ locale: "en", strength: 2 }).select("_id")) {
    throw new AuthError(409, "DUPLICATE", "A project with this name already exists.", { name: "A project with this name already exists." });
  }
  const teamIds = await checkTeams(me, body.teamIds);
  const p = await projectModel.create({
    companyId: me.companyId, key: makeKey(name), name, description: clean(body.description, 300),
    status: startAt.getTime() > Date.now() ? "PLANNING" : "ACTIVE", visibility, ownerId,
    memberIds: Array.from(new Set([sid(ownerId), me.userId])).map((x) => new Types.ObjectId(x)), teamIds, startAt, dueAt,
  });
  return { id: sid(p._id) };
}

/* ---------------------------------------------------------------- DETAIL */
export async function projectDetail(me: PMe, id: string) {
  await connectDB();
  const p = await getProject(me, id);
  const manage = canManage(me, p);
  const contribute = canContribute(me, p);

  const [st, files] = await Promise.all([
    stats(me.companyId, [p._id]),
    projectFileModel.find({ projectId: p._id, companyId: me.companyId }).sort({ createdAt: -1 }).lean<{ _id: Id; name: string; mime: string; size: number; uploadedBy: Id; createdAt: Date }[]>(),
  ]);
  const s = st.get(sid(p._id)) ?? { total: 0, done: 0, review: 0, overdue: 0 };
  const h = healthOf({ status: p.status, startAt: p.startAt, dueAt: p.dueAt, ...s });

  // Owner and admin see every project task. Others see only tasks inside their own task scope.
  const taskWhere = manage || isOwner(me, p) ? { companyId: me.companyId, projectId: p._id } : { $and: [{ projectId: p._id }, await scope(me)] };
  const tasks = await taskModel.find(taskWhere).sort({ dueKey: 1, _id: 1 }).limit(60)
    .select("key title status priority assigneeId dueAt").lean<{ _id: Id; key: string; title: string; status: string; priority: string; assigneeId: Id; dueAt: Date | null }[]>();

  const memberIds = Array.from(new Set([sid(p.ownerId), ...p.memberIds.map(sid)]));
  const [ms, teams] = await Promise.all([
    Membership.find({ companyId: me.companyId, userId: { $in: memberIds }, status: "ACTIVE" }).select("userId role jobTitle").lean<{ userId: Id; role: string; jobTitle?: string }[]>(),
    p.teamIds.length ? teamModel.find({ _id: { $in: p.teamIds }, companyId: me.companyId }).select("name").lean<{ _id: Id; name: string }[]>() : Promise.resolve([]),
  ]);
  const nm = await names([...memberIds, ...tasks.map((t) => t.assigneeId), ...files.map((f) => f.uploadedBy)]);

  let available: { id: string; name: string; jobTitle: string }[] = [];
  if (manage) {
    const all = await Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $nin: memberIds } }).select("userId jobTitle").lean<{ userId: Id; jobTitle?: string }[]>();
    const n2 = await names(all.map((m) => m.userId));
    available = all.map((m) => ({ id: sid(m.userId), name: n2.get(sid(m.userId)) ?? "Unknown", jobTitle: m.jobTitle ?? "" })).sort((a, b) => a.name.localeCompare(b.name));
  }

  return {
    meId: me.userId, meRole: me.role,
    project: {
      id: sid(p._id), key: p.key, name: p.name, description: p.description, status: p.status, visibility: p.visibility,
      ownerId: sid(p.ownerId), ownerName: nm.get(sid(p.ownerId)) ?? "Unknown", startAt: p.startAt, dueAt: p.dueAt,
      teams: teams.map((t) => ({ id: sid(t._id), name: t.name })),
    },
    numbers: { ...s, progress: progressOf(s.total, s.done), schedule: scheduleOf(p.startAt, p.dueAt), health: h.health, reason: h.reason },
    milestones: p.milestones.map((m) => ({ id: sid(m._id), name: m.name, dueAt: m.dueAt, done: m.done })),
    members: ms.map((m) => ({ id: sid(m.userId), name: nm.get(sid(m.userId)) ?? "Unknown", role: m.role, jobTitle: m.jobTitle ?? "", isOwner: sid(m.userId) === sid(p.ownerId) }))
      .sort((a, b) => Number(b.isOwner) - Number(a.isOwner) || a.name.localeCompare(b.name)),
    available,
    tasks: tasks.map((t) => ({ id: sid(t._id), key: t.key, title: t.title, status: t.status, priority: t.priority, assignee: nm.get(sid(t.assigneeId)) ?? "Unknown", dueAt: t.dueAt })),
    files: files.map((f) => ({
      id: sid(f._id), name: f.name, mime: f.mime, size: f.size, by: nm.get(sid(f.uploadedBy)) ?? "Unknown", at: f.createdAt,
      canDelete: manage || sid(f.uploadedBy) === me.userId,
    })),
    can: { manage, contribute, archive: me.role === "ADMIN", addTasks: contribute && p.status !== "COMPLETED", pickOwner: me.role === "ADMIN" },
  };
}

/* ---------------------------------------------------------------- UPDATE */
export async function updateProject(me: PMe, id: string, body: Record<string, unknown>) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only an admin, or the manager who owns this project, can change it.");

  if (body.name !== undefined) {
    const name = clean(body.name, 60);
    if (name.length < 2) throw bad("Enter a name of at least 2 characters.", "name");
    if (name.toLowerCase() !== p.name.toLowerCase() &&
        (await projectModel.findOne({ companyId: me.companyId, status: { $ne: "ARCHIVED" }, name, _id: { $ne: p._id } }).collation({ locale: "en", strength: 2 }).select("_id"))) {
      throw new AuthError(409, "DUPLICATE", "A project with this name already exists.", { name: "A project with this name already exists." });
    }
    p.name = name;
  }
  if (body.description !== undefined) p.description = clean(body.description, 300);
  if (body.visibility !== undefined) p.visibility = body.visibility === "PRIVATE" ? "PRIVATE" : "COMPANY";
  if (body.status !== undefined) {
    if (typeof body.status !== "string" || !STATUSES.includes(body.status)) throw bad("Choose a valid status.", "status");
    p.status = body.status;
  }
  if (body.startAt !== undefined || body.dueAt !== undefined) {
    const startAt = body.startAt !== undefined ? parseDate(body.startAt, "startAt") : p.startAt;
    const dueAt = body.dueAt !== undefined ? parseDate(body.dueAt, "dueAt") : p.dueAt;
    if (!startAt || !dueAt) throw bad("Choose both dates.", "dueAt");
    if (dueAt.getTime() <= startAt.getTime()) throw bad("The due date must be after the start date.", "dueAt");
    p.startAt = startAt;
    p.dueAt = dueAt;
  }
  if (body.teamIds !== undefined) p.teamIds = await checkTeams(me, body.teamIds);
  if (body.ownerId !== undefined && sid(body.ownerId) !== sid(p.ownerId)) {
    if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can change the owner.");
    const o = await activeStaff(me, body.ownerId);
    if (o.role === "EMPLOYEE") throw bad("Only an admin or manager can own a project.", "ownerId");
    p.ownerId = o.userId;
    if (!p.memberIds.some((m) => sid(m) === sid(o.userId))) p.memberIds.push(o.userId);
  }
  await p.save();
  return { id: sid(p._id) };
}

export async function archiveProject(me: PMe, id: string) {
  await connectDB();
  if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only an admin can archive a project.");
  const p = await getProject(me, id);
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $set: { status: "ARCHIVED" } });
  return { archived: true }; // its tasks stay, with the link kept for the record
}

/* --------------------------------------------------------------- PEOPLE */
export async function addMember(me: PMe, id: string, userId: unknown) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only the owner or an admin can add people.");
  const m = await activeStaff(me, userId);
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $addToSet: { memberIds: m.userId } });
  return { added: true };
}

export async function removeMember(me: PMe, id: string, userId: string) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only the owner or an admin can remove people.");
  if (!valid(userId)) throw nf("Person");
  if (sid(p.ownerId) === userId) throw new AuthError(409, "OWNER", "The owner cannot be removed. Change the owner first.");
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $pull: { memberIds: new Types.ObjectId(userId) } });
  return { removed: true };
}

/* ------------------------------------------------------------ MILESTONES */
export async function addMilestone(me: PMe, id: string, body: Record<string, unknown>) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only the owner or an admin can change milestones.");
  const name = clean(body.name, 80);
  if (name.length < 2) throw bad("Enter a milestone name.", "name");
  if (p.milestones.length >= 30) throw new AuthError(409, "LIMIT", "A project can have up to 30 milestones.");
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $push: { milestones: { name, dueAt: parseDate(body.dueAt, "dueAt"), done: false } } });
  return { added: true };
}

export async function updateMilestone(me: PMe, id: string, mid: string, body: Record<string, unknown>) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only the owner or an admin can change milestones.");
  if (!valid(mid)) throw nf("Milestone");
  const set: Record<string, unknown> = {};
  if (typeof body.done === "boolean") set["milestones.$.done"] = body.done;
  if (body.name !== undefined) { const n = clean(body.name, 80); if (n.length < 2) throw bad("Enter a milestone name.", "name"); set["milestones.$.name"] = n; }
  if (body.dueAt !== undefined) set["milestones.$.dueAt"] = parseDate(body.dueAt, "dueAt");
  const r = await projectModel.updateOne({ _id: p._id, companyId: me.companyId, "milestones._id": mid }, { $set: set });
  if (r.matchedCount === 0) throw nf("Milestone");
  return { updated: true };
}

export async function removeMilestone(me: PMe, id: string, mid: string) {
  await connectDB();
  const p = await getProject(me, id);
  if (!canManage(me, p)) throw new AuthError(403, "FORBIDDEN", "Only the owner or an admin can change milestones.");
  if (!valid(mid)) throw nf("Milestone");
  await projectModel.updateOne({ _id: p._id, companyId: me.companyId }, { $pull: { milestones: { _id: new Types.ObjectId(mid) } } });
  return { removed: true };
}