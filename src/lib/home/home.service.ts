import { Types } from "mongoose";
import User from "../../model/user.model";
import TeamMember from "../../model/TeamMember";
import teamModel from "../../model/team.model";
import connectDB from "../db";
import { DONE } from "../tasks/tasks.rules";
import taskModel from "../../model/task.model";
import taskEvent from "../../model/taskEvent";
import Membership from "../../model/membership.model";
import departmentModel from "../../model/department.model";
import projectModel from "../../model/project.model";
import { healthOf, progressOf } from "../projects/projects.rules";
import meetingModel from "../../model/meeting.model";
import conversationMemberModel from "../../model/conversationMember.model";
import conversationModel from "../../model/conversation.model";
import Company from "../../model/company.model";
import { seatInfo } from "../invites";
// Add this import near your other model imports at the top of the file:
import messageModel from "../../model/message.model"; // Adjust the relative path if needed
export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Me = { userId: string; companyId: string; role: Role; name: string };
type Id = Types.ObjectId;
const sid = (v: unknown) => String(v);
const oid = (v: unknown) => new Types.ObjectId(String(v));
const HOUR = 3600_000, DAY = 86400_000;
const first = (n: string) => n.split(" ")[0];

async function names(ids: unknown[]) {
  const c = Array.from(new Set(ids.filter(Boolean).map(sid)));
  if (!c.length) return new Map<string, string>();
  const u = await User.find({ _id: { $in: c } }).select("name").lean<{ _id: Id; name: string }[]>();
  return new Map(u.map((x) => [sid(x._id), x.name]));
}

async function teammateIds(me: Me): Promise<string[]> {
  const mine = await TeamMember.find({ companyId: me.companyId, userId: me.userId }).distinct("teamId");
  if (!mine.length) return [me.userId];
  const teams = await teamModel.find({ companyId: me.companyId, status: "ACTIVE", _id: { $in: mine } }).distinct("_id");
  const ids = teams.length ? await TeamMember.find({ companyId: me.companyId, teamId: { $in: teams } }).distinct("userId") : [];
  return Array.from(new Set([me.userId, ...ids.map(sid)]));
}

/* One place decides which tasks each role may count */
async function scope(me: Me): Promise<Record<string, unknown>> {
  const base = { companyId: oid(me.companyId) };
  if (me.role === "ADMIN") return base;
  if (me.role === "MANAGER") return { ...base, $or: [{ assigneeId: { $in: (await teammateIds(me)).map(oid) } }, { createdById: oid(me.userId) }] };
  return { ...base, $or: [{ assigneeId: oid(me.userId) }, { createdById: oid(me.userId) }] };
}

type T = { _id: Id; key: string; title: string; status: string; priority: string; assigneeId: Id; createdById: Id; dueAt: Date | null; updatedAt: Date; createdAt: Date; verifiedAt?: Date | null; proofRequired?: boolean };

export async function getHome(me: Me) {
  await connectDB();
  const now = new Date();
  const staff = me.role !== "EMPLOYEE";
  const sc = await scope(me);
  const startDay = new Date(now); startDay.setHours(0, 0, 0, 0);
  const endDay = new Date(startDay.getTime() + DAY);
  const since30 = new Date(now.getTime() - 30 * DAY);
  const since56 = new Date(now.getTime() - 56 * DAY);

  /* ---- all open tasks in scope (bounded) and a few aggregates ---- */
  const [open, statusAgg, doneRecent, createdWeekly, doneWeekly] = await Promise.all([
    taskModel.find({ ...sc, status: { $nin: DONE } }).sort({ dueAt: 1 }).limit(500)
      .select("key title status priority assigneeId createdById dueAt updatedAt createdAt proofRequired").lean<T[]>(),
    taskModel.aggregate<{ _id: string; n: number }>([{ $match: sc }, { $group: { _id: "$status", n: { $sum: 1 } } }]),
    taskModel.find({ ...sc, verifiedAt: { $gte: since30 } }).select("dueAt verifiedAt createdAt").limit(2000).lean<{ dueAt: Date | null; verifiedAt: Date; createdAt: Date }[]>(),
    taskModel.aggregate<{ _id: number; n: number }>([{ $match: { ...sc, createdAt: { $gte: since56 } } }, { $group: { _id: { $floor: { $divide: [{ $subtract: [now, "$createdAt"] }, 7 * DAY] } }, n: { $sum: 1 } } }]),
    taskModel.aggregate<{ _id: number; n: number }>([{ $match: { ...sc, verifiedAt: { $gte: since56 } } }, { $group: { _id: { $floor: { $divide: [{ $subtract: [now, "$verifiedAt"] }, 7 * DAY] } }, n: { $sum: 1 } } }]),
  ]);

  const overdue = open.filter((t) => t.dueAt && t.dueAt < now);
  const dueToday = open.filter((t) => t.dueAt && t.dueAt >= startDay && t.dueAt < endDay);
  const waiting = open.filter((t) => t.status === "AWAITING_VERIFICATION");
  const stuck = waiting.filter((t) => now.getTime() - t.updatedAt.getTime() > 24 * HOUR);
  const mine = open.filter((t) => sid(t.assigneeId) === me.userId);
  const reviewQueue = staff ? waiting.filter((t) => sid(t.assigneeId) !== me.userId) : [];

  /* ---- Focus now: the next five things for you ---- */
  const rank = (t: T) => (t.dueAt && t.dueAt < now ? 0 : t.status === "PROOF_REQUIRED" || t.status === "REJECTED" ? 1 : t.dueAt && t.dueAt < endDay ? 2 : t.status === "IN_FOCUS" ? 3 : 4);
  const focusRaw = [...mine].sort((a, b) => rank(a) - rank(b) || (a.dueAt?.getTime() ?? 9e15) - (b.dueAt?.getTime() ?? 9e15)).slice(0, 5);
  const why = (t: T) => (t.dueAt && t.dueAt < now ? "Overdue" : t.status === "REJECTED" ? "Changes requested" : t.status === "PROOF_REQUIRED" ? "Add proof" : t.dueAt && t.dueAt < endDay ? "Due today" : t.status === "IN_FOCUS" ? "In focus" : "Up next");

  /* ---- Verification health ---- */
  const verified = doneRecent.filter((d) => d.verifiedAt);
  const onTime = verified.filter((d) => !d.dueAt || d.verifiedAt <= new Date(d.dueAt.getTime() + DAY)).length;
  const events30 = staff ? await taskEvent.countDocuments({ companyId: me.companyId, text: /request|changes/i, createdAt: { $gte: since30 } }) : 0;
  const health = staff
    ? { verified30: verified.length, onTimeRate: verified.length ? Math.round((onTime / verified.length) * 100) : null, firstPassRate: verified.length + events30 ? Math.round((verified.length / (verified.length + events30)) * 100) : null, avgDaysToFinish: verified.length ? Math.round((verified.reduce((n, d) => n + (d.verifiedAt.getTime() - d.createdAt.getTime()), 0) / verified.length / DAY) * 10) / 10 : null }
    : null;

  /* ---- Status breakdown ---- */
  const statuses = Object.fromEntries(statusAgg.map((s) => [s._id, s.n]));

  /* ---- Weekly pulse: 8 weeks, oldest first ---- */
  const wk = (list: { _id: number; n: number }[]) => Array.from({ length: 8 }, (_, i) => list.find((x) => x._id === 7 - i)?.n ?? 0);
  const pulse = staff ? { created: wk(createdWeekly), completed: wk(doneWeekly) } : null;

  /* ---- People and departments workload ---- */
  let workload: { id: string; name: string; open: number; overdue: number }[] = [];
  let deptLoad: { id: string; name: string; people: number; open: number; overdue: number }[] = [];
  if (staff) {
    const ids = me.role === "ADMIN" ? (await Membership.find({ companyId: me.companyId, status: "ACTIVE" }).distinct("userId")).map(sid) : await teammateIds(me);
    const per = new Map<string, { open: number; overdue: number }>();
    open.forEach((t) => { const k = sid(t.assigneeId); const c = per.get(k) ?? { open: 0, overdue: 0 }; c.open++; if (t.dueAt && t.dueAt < now) c.overdue++; per.set(k, c); });
    const nm = await names(ids);
    workload = ids.map((id) => ({ id, name: nm.get(id) ?? "Unknown", open: per.get(id)?.open ?? 0, overdue: per.get(id)?.overdue ?? 0 })).sort((a, b) => b.overdue - a.overdue || b.open - a.open).slice(0, 8);

    if (me.role === "ADMIN") {
      const [ds, ms] = await Promise.all([
        departmentModel.find({ companyId: me.companyId }).select("name").lean<{ _id: Id; name: string }[]>(),
        Membership.find({ companyId: me.companyId, status: "ACTIVE", departmentId: { $ne: null } }).select("userId departmentId").lean<{ userId: Id; departmentId: Id }[]>(),
      ]);
      deptLoad = ds.map((d) => {
        const people = ms.filter((m) => sid(m.departmentId) === sid(d._id)).map((m) => sid(m.userId));
        return { id: sid(d._id), name: d.name, people: people.length, open: people.reduce((n, p) => n + (per.get(p)?.open ?? 0), 0), overdue: people.reduce((n, p) => n + (per.get(p)?.overdue ?? 0), 0) };
      }).sort((a, b) => b.open - a.open);
    }
  }

  /* ---- Projects at a glance ---- */
  const pf: Record<string, unknown> = { companyId: me.companyId, status: { $in: ["PLANNING", "ACTIVE", "ON_HOLD"] } };
  if (me.role !== "ADMIN") pf.$or = [{ visibility: "COMPANY" }, { ownerId: me.userId }, { memberIds: me.userId }];
  const prj = (await projectModel.find(pf).sort({ dueAt: 1 }).limit(6).select("name key status startAt dueAt").lean<{ _id: Id; name: string; key: string; status: string; startAt?: Date; dueAt?: Date }[]>()).filter((p) => p.startAt && p.dueAt);
  const pst = prj.length ? await taskModel.aggregate<{ _id: Id; total: number; done: number; overdue: number }>([
    { $match: { companyId: oid(me.companyId), projectId: { $in: prj.map((p) => p._id) } } },
    { $group: { _id: "$projectId", total: { $sum: 1 }, done: { $sum: { $cond: [{ $in: ["$status", DONE] }, 1, 0] } }, overdue: { $sum: { $cond: [{ $and: [{ $ne: ["$dueAt", null] }, { $lt: ["$dueAt", now] }, { $not: [{ $in: ["$status", DONE] }] }] }, 1, 0] } } } },
  ]) : [];
  const projects = prj.map((p) => {
    const s = pst.find((x) => sid(x._id) === sid(p._id)) ?? { total: 0, done: 0, overdue: 0 };
    const h = healthOf({ status: p.status, startAt: p.startAt!, dueAt: p.dueAt!, ...s });
    return { id: sid(p._id), name: p.name, key: p.key, progress: progressOf(s.total, s.done), dueAt: p.dueAt, health: h.health, reason: h.reason };
  });

  /* ---- Meetings today ---- */
  const mt = await meetingModel.find({ companyId: me.companyId, status: { $in: ["SCHEDULED", "LIVE"] }, startAt: { $gte: new Date(now.getTime() - HOUR), $lt: endDay }, $or: [{ hostId: me.userId }, { invitedIds: me.userId }] })
    .sort({ startAt: 1 }).limit(5).select("title kind startAt durationMin status").lean<{ _id: Id; title: string; kind: string; startAt: Date; durationMin: number; status: string }[]>();

  /* ---- Latest broadcast you belong to ---- */
  let announcement: null | { convId: string; msgId: string; title: string; from: string; text: string; at: Date; needsAck: boolean; acked: number; total: number } = null;
  const mem = await conversationMemberModel.find({ companyId: me.companyId, userId: me.userId }).distinct("conversationId");
  const bc = await conversationModel.find({ _id: { $in: mem }, kind: "BROADCAST", status: "ACTIVE" }).select("_id name").lean<{ _id: Id; name: string }[]>();
  if (bc.length) {
    const fresh = new Date(now.getTime() - 3 * DAY); // older than 3 days is not news any more
    const m = await messageModel.findOne({ conversationId: { $in: bc.map((b) => b._id) }, deletedAt: null, createdAt: { $gte: fresh } }).sort({ createdAt: -1 }).lean<{ _id: Id; conversationId: Id; senderId: Id; text: string; createdAt: Date; requireAck: boolean; ackedBy: Id[] }>();
    if (m) {
      const total = Math.max(0, (await conversationMemberModel.countDocuments({ conversationId: m.conversationId })) - 1);
      const nm = await names([m.senderId]);
      const acked = m.ackedBy.some((a) => sid(a) === me.userId);
      const mine = sid(m.senderId) === me.userId;
      // someone who already acknowledged does not need to see it again
      if (!(m.requireAck && acked && !mine)) {
        announcement = { convId: sid(m.conversationId), msgId: sid(m._id), title: bc.find((b) => sid(b._id) === sid(m.conversationId))?.name ?? "Announcement", from: nm.get(sid(m.senderId)) ?? "Someone", text: m.text.slice(0, 240), at: m.createdAt,
          needsAck: m.requireAck && !mine && !acked, acked: m.ackedBy.length, total, canRemove: mine || me.role === "ADMIN" } as typeof announcement & { canRemove: boolean };
      }
    }
  }

  /* ---- Recent activity (scoped) ---- */
  const ids = (await taskModel.find(sc).sort({ updatedAt: -1 }).limit(200).select("_id key title").lean<{ _id: Id; key: string; title: string }[]>());
  const ev = ids.length ? await taskEvent.find({ companyId: me.companyId, taskId: { $in: ids.map((t) => t._id) } }).sort({ createdAt: -1 }).limit(8).lean<{ taskId: Id; actorId: Id; text: string; createdAt: Date }[]>() : [];
  const en = await names(ev.map((e) => e.actorId));
  const activity = ev.map((e) => ({ who: en.get(sid(e.actorId)) ?? "Someone", text: e.text, task: ids.find((t) => sid(t._id) === sid(e.taskId))?.key ?? "", at: e.createdAt }));

  /* ---- Admin only: setup checklist, plan usage, gaps ---- */
  let setup: null | { steps: { id: string; label: string; done: boolean; href: string }[]; doneCount: number } = null;
  let plan: null | { used: number; max: number; managersUsed: number; maxManagers: number; name: string } = null;
  let gaps: { kind: "department" | "team"; name: string; href: string }[] = [];
  if (me.role === "ADMIN") {
    const [deptN, teamN, memN, taskN, seats, co, noHead, noLead] = await Promise.all([
      departmentModel.countDocuments({ companyId: me.companyId }), teamModel.countDocuments({ companyId: me.companyId, status: "ACTIVE" }),
      Membership.countDocuments({ companyId: me.companyId, status: "ACTIVE" }), taskModel.countDocuments({ companyId: me.companyId }),
      seatInfo(me.companyId), Company.findById(me.companyId).select("plan").lean<{ plan?: string }>(),
      departmentModel.find({ companyId: me.companyId, headId: null }).select("name").limit(3).lean<{ name: string }[]>(),
      teamModel.find({ companyId: me.companyId, status: "ACTIVE", leadId: null }).select("name").limit(3).lean<{ name: string }[]>(),
    ]);
    const steps = [
      { id: "dept", label: "Create a department", done: deptN > 0, href: "/departments" },
      { id: "team", label: "Create a team", done: teamN > 0, href: "/team" },
      { id: "invite", label: "Invite your first person", done: memN > 1, href: "/people?invite=1" },
      { id: "task", label: "Assign the first task", done: taskN > 0, href: "/tasks?new=1" },
    ];
    setup = { steps, doneCount: steps.filter((s) => s.done).length };
    plan = { used: seats.used, max: seats.max, managersUsed: seats.managersUsed, maxManagers: seats.maxManagers, name: co?.plan ?? "FREE" };
    gaps = [...noHead.map((d) => ({ kind: "department" as const, name: d.name, href: "/departments" })), ...noLead.map((t) => ({ kind: "team" as const, name: t.name, href: "/team" }))];
  }

  const nmAll = await names([...focusRaw.map((t) => t.assigneeId), ...reviewQueue.slice(0, 6).map((t) => t.assigneeId), ...stuck.slice(0, 5).map((t) => t.assigneeId)]);
  const row = (t: T) => ({ id: sid(t._id), key: t.key, title: t.title, status: t.status, priority: t.priority, dueAt: t.dueAt, assignee: nmAll.get(sid(t.assigneeId)) ?? "Unknown" });

  return {
    meRole: me.role, firstName: first(me.name),
    numbers: { open: open.length, overdue: overdue.length, dueToday: dueToday.length, waiting: waiting.length, mine: mine.length },
    focus: focusRaw.map((t) => ({ ...row(t), why: why(t) })),
    attention: {
      overdue: overdue.slice(0, 5).map(row),
      stuck: stuck.slice(0, 5).map((t) => ({ ...row(t), hours: Math.round((now.getTime() - t.updatedAt.getTime()) / HOUR) })),
      gaps,
    },
    review: reviewQueue.slice(0, 6).map(row), reviewTotal: reviewQueue.length,
    health, statuses, pulse, workload, deptLoad, projects,
    meetings: mt.map((m) => ({ id: sid(m._id), title: m.title, kind: m.kind, startAt: m.startAt, durationMin: m.durationMin, live: m.status === "LIVE" })),
    announcement, activity, setup, plan,
  };
}