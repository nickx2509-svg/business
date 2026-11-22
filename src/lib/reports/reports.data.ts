import { Types } from "mongoose";
import { HEALTH_LABEL, STATUS_LABEL, type Role, type Row } from "./reports.registry";
import { AuthError } from "../auth/auth.errors";
import User from "../../model/user.model";
import TeamMember from "../../model/TeamMember";
import teamModel from "../../model/team.model";
import Membership from "../../model/membership.model";
import departmentModel from "../../model/department.model";
import taskModel from "../../model/task.model";
import projectModel from "../../model/project.model";
import taskEvent from "../../model/taskEvent";
import authSessionModel from "../../model/authSession.model";
import { DONE } from "../tasks/tasks.rules";
import { healthOf, progressOf } from "../projects/projects.rules";

export type Me = { userId: string; companyId: string; role: Role; name: string };
export type Filters = { from: Date | null; to: Date | null; status: string[]; userIds: string[] | null; limit: number };
export type Fetched = { rows: Row[]; total: number };

type Id = Types.ObjectId;
const sid = (v: unknown) => String(v);
const valid = (v: unknown): v is string => typeof v === "string" && Types.ObjectId.isValid(v);
const oids = (l: unknown[]) => l.map((x) => new Types.ObjectId(String(x)));
const cap = (s: string) => (s ? s.charAt(0) + s.slice(1).toLowerCase() : "");
const range = (f: Filters) => (f.from || f.to ? { ...(f.from ? { $gte: f.from } : {}), ...(f.to ? { $lte: f.to } : {}) } : null);
const nf = (w: string) => new AuthError(404, "NOT_FOUND", `${w} not found.`);

async function names(ids: unknown[]) {
  const clean = Array.from(new Set(ids.filter(Boolean).map(sid)));
  if (!clean.length) return new Map<string, string>();
  const u = await User.find({ _id: { $in: clean } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}

async function teammateIds(me: Me): Promise<string[]> {
  const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
  if (!mine.length) return [me.userId];
  const teams = await teamModel.find({ companyId: me.companyId, status: "ACTIVE", _id: { $in: mine } }).distinct("_id");
  const ids = teams.length ? await TeamMember.find({ companyId: me.companyId, teamId: { $in: teams } }).distinct("userId") : [];
  return Array.from(new Set([me.userId, ...ids.map(sid)]));
}

/* The same visibility the Tasks and Projects pages use, kept here so Reports cannot break if those files change */
async function taskVisibility(me: Me): Promise<Record<string, unknown>> {
  const base = { companyId: me.companyId };
  if (me.role === "ADMIN") return base;
  if (me.role === "MANAGER") return { ...base, $or: [{ assigneeId: { $in: await teammateIds(me) } }, { createdById: me.userId }] };
  return { ...base, $or: [{ assigneeId: me.userId }, { createdById: me.userId }] };
}

function projectVisibility(me: Me): Record<string, unknown> {
  const base = { companyId: me.companyId, status: { $ne: "ARCHIVED" } };
  return me.role === "ADMIN" ? base : { ...base, $or: [{ visibility: "COMPANY" }, { ownerId: me.userId }, { memberIds: me.userId }] };
}

/* ------------------------------------------------------------------
   Scope: which people the report is about. Checked against the caller's role.
------------------------------------------------------------------- */
export async function resolveScope(me: Me, s: Record<string, unknown>): Promise<{ ids: string[] | null; label: string }> {
  if (me.role === "EMPLOYEE") return { ids: null, label: "Your tasks" };
  const base = me.role === "ADMIN" ? "Whole company" : "Your teams";

  if (valid(s.personId)) {
    const ok = me.role === "ADMIN"
      ? await Membership.exists({ companyId: me.companyId, userId: s.personId, status: { $in: ["ACTIVE", "INACTIVE"] } })
      : (await teammateIds(me)).includes(s.personId);
    if (!ok) throw nf("Person");
    return { ids: [s.personId], label: (await names([s.personId])).get(s.personId) ?? "Person" };
  }
  if (valid(s.teamId)) {
    const t = await teamModel.findOne({ _id: s.teamId, companyId: me.companyId, status: "ACTIVE" }).select("name");
    if (!t) throw nf("Team");
    if (me.role === "MANAGER" && !(await TeamMember.exists({ companyId: me.companyId, teamId: t._id, userId: me.userId }))) {
      throw new AuthError(403, "FORBIDDEN", "You can only report on teams you belong to.");
    }
    return { ids: (await TeamMember.find({ companyId: me.companyId, teamId: t._id }).distinct("userId")).map(sid), label: `Team: ${t.name}` };
  }
  if (valid(s.departmentId)) {
    if (me.role !== "ADMIN") throw new AuthError(403, "FORBIDDEN", "Only admins can report on a whole department.");
    const d = await departmentModel.findOne({ _id: s.departmentId, companyId: me.companyId }).select("name");
    if (!d) throw nf("Department");
    return { ids: (await Membership.find({ companyId: me.companyId, departmentId: d._id, status: "ACTIVE" }).distinct("userId")).map(sid), label: `Department: ${d.name}` };
  }
  return { ids: null, label: base };
}

/* open, overdue and verified-in-30-days per person, in one query */
async function workload(companyId: string, userIds: unknown[]) {
  const out = new Map<string, { open: number; overdue: number; v30: number }>();
  if (!userIds.length) return out;
  const now = new Date();
  const since = new Date(Date.now() - 30 * 864e5);
  const rows = await taskModel.aggregate<{ _id: Id; open: number; overdue: number; v30: number }>([
    { $match: { companyId: new Types.ObjectId(companyId), assigneeId: { $in: oids(userIds) } } },
    {
      $group: {
        _id: "$assigneeId",
        open: { $sum: { $cond: [{ $in: ["$status", DONE] }, 0, 1] } },
        overdue: { $sum: { $cond: [{ $and: [{ $ne: ["$dueAt", null] }, { $lt: ["$dueAt", now] }, { $not: [{ $in: ["$status", DONE] }] }] }, 1, 0] } },
        v30: { $sum: { $cond: [{ $and: [{ $ne: ["$verifiedAt", null] }, { $gte: ["$verifiedAt", since] }] }, 1, 0] } },
      },
    },
  ]);
  rows.forEach((r) => out.set(sid(r._id), r));
  return out;
}
const sumLoad = (m: Map<string, { open: number; overdue: number; v30: number }>, ids: string[]) =>
  ids.reduce((a, id) => { const w = m.get(id); return w ? { open: a.open + w.open, overdue: a.overdue + w.overdue, v30: a.v30 + w.v30 } : a; }, { open: 0, overdue: 0, v30: 0 });

/* ------------------------------------------------------------------ TASKS */
type TaskLean = {
  key: string; title: string; status: string; priority: string; assigneeId: Id; createdById: Id; verifiedById?: Id | null;
  dueAt: Date | null; createdAt: Date; verifiedAt?: Date | null; projectId?: Id | null; proofRequired: boolean;
};

async function scopedTaskWhere(me: Me, f: Filters) {
  const and: Record<string, unknown>[] = [await taskVisibility(me)];
  if (f.userIds) and.push({ assigneeId: { $in: oids(f.userIds) } });
  return and;
}

async function tasks(me: Me, f: Filters): Promise<Fetched> {
  const and = await scopedTaskWhere(me, f);
  if (f.status.length) and.push({ status: { $in: f.status } });
  const r = range(f);
  if (r) and.push({ createdAt: r });
  const where = { $and: and };

  const [docs, total] = await Promise.all([
    taskModel.find(where).sort({ createdAt: -1, _id: -1 }).limit(f.limit).lean<TaskLean[]>(),
    taskModel.countDocuments(where),
  ]);
  const nm = await names(docs.flatMap((d) => [d.assigneeId, d.createdById, d.verifiedById]));
  const pids = Array.from(new Set(docs.map((d) => d.projectId).filter(Boolean).map(sid)));
  const pj = pids.length
    ? new Map((await projectModel.find({ _id: { $in: pids }, companyId: me.companyId }).select("name").lean<{ _id: Id; name: string }[]>()).map((p) => [sid(p._id), p.name]))
    : new Map<string, string>();
  const now = Date.now();

  return {
    total,
    rows: docs.map((d) => ({
      key: d.key, title: d.title, status: STATUS_LABEL[d.status] ?? d.status, priority: cap(d.priority),
      assignee: nm.get(sid(d.assigneeId)) ?? "Unknown", createdBy: nm.get(sid(d.createdById)) ?? "Unknown",
      project: d.projectId ? pj.get(sid(d.projectId)) ?? "" : "",
      due: d.dueAt, overdue: d.dueAt && d.dueAt.getTime() < now && !DONE.includes(d.status as never) ? "Yes" : "No",
      created: d.createdAt, verifiedOn: d.verifiedAt ?? null, verifiedBy: d.verifiedById ? nm.get(sid(d.verifiedById)) ?? "" : "",
      proof: d.proofRequired ? "Yes" : "No",
    })),
  };
}

/* --------------------------------------------------------------- WORK LOG */
const KIND: Record<string, string> = { EVENT: "Update", COMMENT: "Comment", PROOF_NOTE: "Proof note" };

async function worklog(me: Me, f: Filters): Promise<Fetched> {
  const ts = await taskModel.find({ $and: await scopedTaskWhere(me, f) }).select("key title").limit(5001).lean<{ _id: Id; key: string; title: string }[]>();
  if (ts.length > 5000) throw new AuthError(409, "TOO_MANY", "Too many tasks for one work log. Pick a team or person first.");
  const where: Record<string, unknown> = { companyId: me.companyId, taskId: { $in: ts.map((t) => t._id) } };
  const r = range(f);
  if (r) where.createdAt = r;

  const [ev, total] = await Promise.all([
    taskEvent.find(where).sort({ createdAt: -1, _id: -1 }).limit(f.limit).lean<{ taskId: Id; kind: string; actorId: Id; text: string; createdAt: Date }[]>(),
    taskEvent.countDocuments(where),
  ]);
  const nm = await names(ev.map((e) => e.actorId));
  const tk = new Map(ts.map((t) => [sid(t._id), t]));
  return {
    total,
    rows: ev.map((e) => ({
      when: e.createdAt, key: tk.get(sid(e.taskId))?.key ?? "", title: tk.get(sid(e.taskId))?.title ?? "",
      person: nm.get(sid(e.actorId)) ?? "Unknown", kind: KIND[e.kind] ?? e.kind, text: e.text,
    })),
  };
}

/* ----------------------------------------------------------------- PEOPLE */
async function people(me: Me, f: Filters): Promise<Fetched> {
  const where: Record<string, unknown> = { companyId: me.companyId, status: me.role === "ADMIN" ? { $in: ["ACTIVE", "INACTIVE"] } : "ACTIVE" };
  let allowed: string[] | null = me.role === "MANAGER" ? await teammateIds(me) : null;
  if (f.userIds) allowed = allowed ? allowed.filter((x) => f.userIds!.includes(x)) : f.userIds;
  if (allowed) where.userId = { $in: allowed };

  const ms = await Membership.find(where).select("userId role status jobTitle departmentId createdAt").lean<{ userId: Id; role: string; status: string; jobTitle?: string; departmentId?: Id | null; createdAt?: Date }[]>();
  const ids = ms.map((m) => m.userId);
  const [nm, users, wl, tms, depts, seen] = await Promise.all([
    names(ids),
    User.find({ _id: { $in: ids } }).select("email").lean<{ _id: Id; email: string }[]>(),
    workload(me.companyId, ids),
    TeamMember.find({ companyId: me.companyId, userId: { $in: ids } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>(),
    departmentModel.find({ companyId: me.companyId }).select("name").lean<{ _id: Id; name: string }[]>(),
    authSessionModel.aggregate<{ _id: Id; last: Date }>([{ $match: { userId: { $in: oids(ids) } } }, { $group: { _id: "$userId", last: { $max: "$lastUsedAt" } } }]),
  ]);
  const teams = await teamModel.find({ _id: { $in: tms.map((t) => t.teamId) }, companyId: me.companyId, status: "ACTIVE" }).select("name").lean<{ _id: Id; name: string }[]>();
  const tname = new Map(teams.map((t) => [sid(t._id), t.name]));
  const email = new Map(users.map((u) => [sid(u._id), u.email]));
  const dname = new Map(depts.map((d) => [sid(d._id), d.name]));
  const last = new Map(seen.map((s) => [sid(s._id), s.last]));

  const rows: Row[] = ms.map((m) => {
    const id = sid(m.userId);
    const w = wl.get(id) ?? { open: 0, overdue: 0, v30: 0 };
    return {
      name: nm.get(id) ?? "Unknown", email: email.get(id) ?? "", position: m.jobTitle ?? "", role: cap(m.role),
      department: m.departmentId ? dname.get(sid(m.departmentId)) ?? "" : "",
      teams: tms.filter((t) => sid(t.userId) === id).map((t) => tname.get(sid(t.teamId))).filter(Boolean).join(", "),
      status: m.status === "ACTIVE" ? "Active" : "Inactive", joined: m.createdAt ?? null, open: w.open, overdue: w.overdue, verified30: w.v30, lastActive: last.get(id) ?? null,
    };
  }).sort((a, b) => String(a.name).localeCompare(String(b.name)));
  return { rows: rows.slice(0, f.limit), total: rows.length };
}

/* ------------------------------------------------------------------ TEAMS */
async function teams(me: Me, f: Filters): Promise<Fetched> {
  const where: Record<string, unknown> = { companyId: me.companyId, status: "ACTIVE" };
  if (me.role === "MANAGER") where._id = { $in: await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId") };
  const ts = await teamModel.find(where).sort({ name: 1 }).collation({ locale: "en", strength: 2 }).lean<{ _id: Id; name: string; departmentId?: Id | null; leadId?: Id | null }[]>();
  const tms = ts.length ? await TeamMember.find({ companyId: me.companyId, teamId: { $in: ts.map((t) => t._id) } }).select("teamId userId").lean<{ teamId: Id; userId: Id }[]>() : [];
  const active = new Set((await Membership.find({ companyId: me.companyId, status: "ACTIVE", userId: { $in: tms.map((t) => t.userId) } }).distinct("userId")).map(sid));
  const [nm, depts, wl] = await Promise.all([
    names(ts.map((t) => t.leadId)),
    departmentModel.find({ companyId: me.companyId }).select("name").lean<{ _id: Id; name: string }[]>(),
    workload(me.companyId, Array.from(active)),
  ]);
  const dname = new Map(depts.map((d) => [sid(d._id), d.name]));

  const rows: Row[] = ts.map((t) => {
    const mem = tms.filter((x) => sid(x.teamId) === sid(t._id) && active.has(sid(x.userId))).map((x) => sid(x.userId));
    const w = sumLoad(wl, mem);
    return { name: t.name, department: t.departmentId ? dname.get(sid(t.departmentId)) ?? "" : "", lead: t.leadId ? nm.get(sid(t.leadId)) ?? "" : "", members: mem.length, open: w.open, overdue: w.overdue, verified30: w.v30 };
  });
  void f;
  return { rows, total: rows.length };
}

/* ------------------------------------------------------------ DEPARTMENTS */
async function departments(me: Me, f: Filters): Promise<Fetched> {
  const ds = await departmentModel.find({ companyId: me.companyId }).sort({ name: 1 }).collation({ locale: "en", strength: 2 }).lean<{ _id: Id; name: string; headId?: Id | null }[]>();
  const [ms, tcount, nm] = await Promise.all([
    Membership.find({ companyId: me.companyId, status: "ACTIVE", departmentId: { $in: ds.map((d) => d._id) } }).select("userId departmentId").lean<{ userId: Id; departmentId: Id }[]>(),
    teamModel.aggregate<{ _id: Id; n: number }>([{ $match: { companyId: new Types.ObjectId(me.companyId), status: "ACTIVE", departmentId: { $in: ds.map((d) => d._id) } } }, { $group: { _id: "$departmentId", n: { $sum: 1 } } }]),
    names(ds.map((d) => d.headId)),
  ]);
  const wl = await workload(me.companyId, ms.map((m) => m.userId));
  const tc = new Map(tcount.map((t) => [sid(t._id), t.n]));
  const rows: Row[] = ds.map((d) => {
    const mem = ms.filter((m) => sid(m.departmentId) === sid(d._id)).map((m) => sid(m.userId));
    const w = sumLoad(wl, mem);
    return { name: d.name, head: d.headId ? nm.get(sid(d.headId)) ?? "" : "", people: mem.length, teams: tc.get(sid(d._id)) ?? 0, open: w.open, overdue: w.overdue, verified30: w.v30 };
  });
  void f;
  return { rows, total: rows.length };
}

/* --------------------------------------------------------------- PROJECTS */
async function projects(me: Me, f: Filters): Promise<Fetched> {
  const and: Record<string, unknown>[] = [projectVisibility(me)];
  const r = range(f);
  if (r) and.push({ dueAt: r });
  const where = { $and: and };
  const [found, total] = await Promise.all([
    projectModel.find(where).sort({ dueAt: 1 }).limit(f.limit).lean<{ _id: Id; key: string; name: string; status: string; ownerId: Id; memberIds?: Id[]; startAt: Date; dueAt: Date }[]>(),
    projectModel.countDocuments(where),
  ]);
  const ps = found.filter((p) => p.startAt && p.dueAt); // old test projects without dates are skipped

  const now = new Date();
  const st = await taskModel.aggregate<{ _id: Id; total: number; done: number; overdue: number }>([
    { $match: { companyId: new Types.ObjectId(me.companyId), projectId: { $in: ps.map((p) => p._id) } } },
    { $group: { _id: "$projectId", total: { $sum: 1 }, done: { $sum: { $cond: [{ $in: ["$status", DONE] }, 1, 0] } },
      overdue: { $sum: { $cond: [{ $and: [{ $ne: ["$dueAt", null] }, { $lt: ["$dueAt", now] }, { $not: [{ $in: ["$status", DONE] }] }] }, 1, 0] } } } },
  ]);
  const sm = new Map(st.map((s) => [sid(s._id), s]));
  const nm = await names(ps.map((p) => p.ownerId));
  return {
    total,
    rows: ps.map((p) => {
      const s = sm.get(sid(p._id)) ?? { total: 0, done: 0, overdue: 0 };
      const h = healthOf({ status: p.status, startAt: p.startAt, dueAt: p.dueAt, total: s.total, done: s.done, overdue: s.overdue });
      return {
        name: p.name, key: p.key, status: cap((p.status ?? "").replace("_", " ")), health: HEALTH_LABEL[h.health] ?? h.health, owner: nm.get(sid(p.ownerId)) ?? "Unknown",
        start: p.startAt, due: p.dueAt, total: s.total, done: s.done, progress: progressOf(s.total, s.done), overdue: s.overdue,
        members: new Set([sid(p.ownerId), ...(p.memberIds ?? []).map(sid)]).size,
      };
    }),
  };
}

export const FETCH = { tasks, worklog, people, teams, departments, projects } as const;