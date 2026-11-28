import { departmentDetail, listDepartments } from "../departments/departments.services";
import { getHome } from "../home/home.service";
import { listMeetings } from "../meetings/meetings.service";
import { listPeople } from "../people/people.service";
import { listProjects } from "../projects/projects.service";
import { exportHistory } from "../reports/reports.service";
import { listTasks } from "../tasks/tasks.service";
import { listTeams, teamDetail } from "../teams/teams.service";
import { ToolSchema } from "./Provider";

export type Ctx = { userId: string; companyId: string; role: "ADMIN" | "MANAGER" | "EMPLOYEE"; name: string };
type Args = Record<string, unknown>;
type Tool = { name: string; description: string; parameters: Record<string, unknown>; run: (me: Ctx, a: Args) => Promise<unknown> };

const str = (v: unknown, n = 60) => (typeof v === "string" ? v.trim().slice(0, n) : "");
const num = (v: unknown, d: number, max: number) => Math.max(1, Math.min(max, Math.floor(Number(v)) || d));
const obj = (p: Record<string, unknown> = {}) => ({ type: "object", properties: p, additionalProperties: false });
const S = { type: "string" };

export const TOOLS: Tool[] = [
  {
    name: "dashboard",
    description: "Headline numbers for the user's scope: open, overdue and due-today tasks, tasks by stage, delivery reliability, first-pass rate, workload per person, workload per department, plan seats, active projects, overdue and aging items.",
    parameters: obj(),
    run: async (me) => {
      const h = await getHome(me);
      return {
        scope: me.role === "ADMIN" ? "whole company" : me.role === "MANAGER" ? "the user's teams" : "the user's own work",
        numbers: h.numbers, tasksByStage: h.statuses, verificationHealth: h.health, workload: h.workload, departmentLoad: h.deptLoad, plan: h.plan,
        projects: h.projects.map((p) => ({ name: p.name, progressPercent: p.progress, health: p.health, reason: p.reason, due: p.dueAt })),
        overdue: h.attention.overdue.map((t) => ({ key: t.key, title: t.title, assignee: t.assignee, due: t.dueAt })),
        waitingTooLong: h.attention.stuck.map((t) => ({ key: t.key, title: t.title, assignee: t.assignee, hours: t.hours })),
        structureGaps: h.attention.gaps,
      };
    },
  },
  {
    name: "search_tasks",
    description: "Find tasks in the user's scope. Returns the exact total and the first matching tasks.",
    parameters: obj({
      query: { ...S, description: "words in the title or the task key" },
      tab: { type: "string", enum: ["all", "mine", "review", "overdue", "done"], description: "review = waiting for approval" },
      status: { ...S, description: "QUEUED, COMMITTED, IN_FOCUS, PROOF_REQUIRED, AWAITING_VERIFICATION, VERIFIED, REJECTED or CLOSED" },
      priority: { ...S, description: "URGENT, HIGH, MEDIUM or LOW" },
      limit: { type: "number", description: "up to 15" },
    }),
    run: async (me, a) => {
      const qs = new URLSearchParams({ tab: str(a.tab, 10) || "all", sort: "due" });
      if (str(a.query)) qs.set("q", str(a.query));
      if (str(a.status, 30)) qs.set("status", str(a.status, 30));
      if (str(a.priority, 10)) qs.set("priority", str(a.priority, 10));
      const r = await listTasks(me, qs);
      return {
        total: r.total, shown: Math.min(r.tasks.length, num(a.limit, 10, 15)),
        tasks: r.tasks.slice(0, num(a.limit, 10, 15)).map((t) => ({ key: t.key, title: t.title, status: t.status, priority: t.priority, assignee: t.assignee.name, due: t.dueAt, overdue: t.overdue, proofRequired: t.proofRequired })),
      };
    },
  },
  {
    name: "people_summary",
    description: "Exact headcount: total people, by role, by department, inactive people and seat usage. Use this for any 'how many people' question.",
    parameters: obj(),
    run: async (me) => {
      const r = await listPeople(me);
      const dn = new Map(r.departments.map((d) => [d.id, d.name]));
      const active = r.people.filter((p) => p.status === "ACTIVE");
      const by = <T extends string>(k: (p: (typeof active)[number]) => T) => active.reduce<Record<string, number>>((o, p) => { const x = k(p); o[x] = (o[x] ?? 0) + 1; return o; }, {});
      return { totalActive: active.length, inactive: r.people.length - active.length, byRole: by((p) => p.role), byDepartment: by((p) => (p.departmentId ? dn.get(p.departmentId) ?? "Unknown" : "No department")), seats: r.seats };
    },
  },
  {
    name: "list_people",
    description: "List people with role, position, department and teams. Filter by a name or position word, a role, or a department name.",
    parameters: obj({ query: S, role: { type: "string", enum: ["ADMIN", "MANAGER", "EMPLOYEE"] }, department: S, limit: { type: "number" } }),
    run: async (me, a) => {
      const r = await listPeople(me);
      const dn = new Map(r.departments.map((d) => [d.id, d.name])), tn = new Map(r.teams.map((t) => [t.id, t.name]));
      const q = str(a.query).toLowerCase(), dep = str(a.department).toLowerCase(), role = str(a.role, 10);
      const rows = r.people.filter((p) => (!q || `${p.name} ${p.jobTitle}`.toLowerCase().includes(q)) && (!role || p.role === role) && (!dep || (dn.get(p.departmentId ?? "") ?? "").toLowerCase().includes(dep)));
      return {
        total: rows.length,
        people: rows.slice(0, num(a.limit, 25, 40)).map((p) => ({ name: p.name, role: p.role, position: p.jobTitle, department: dn.get(p.departmentId ?? "") ?? null, teams: p.teamIds.map((i) => tn.get(i)).filter(Boolean), status: p.status, ...(me.role !== "EMPLOYEE" ? { email: p.email } : {}) })),
      };
    },
  },
  {
    name: "list_teams",
    description: "All teams with their lead, department and member count.",
    parameters: obj(),
    run: async (me) => { const r = await listTeams(me); return { total: r.teams.length, teams: r.teams.map((t) => ({ name: t.name, department: t.departmentName, lead: t.leadName, members: t.memberCount, activeNow: t.online })) }; },
  },
  {
    name: "team_details",
    description: "One team: its members (name, position, role, whether lead) and its projects. Pass part of the team name.",
    parameters: { ...obj({ name: S }), required: ["name"] },
    run: async (me, a) => {
      const n = str(a.name).toLowerCase();
      const hit = (await listTeams(me)).teams.find((t) => t.name.toLowerCase().includes(n));
      if (!hit) return { error: "No team with that name is visible to this user." };
      const d = await teamDetail(me, hit.id);
      return { name: d.name, department: d.department?.name ?? null, memberCount: d.members.length, members: d.members.map((m) => ({ name: m.name, position: m.jobTitle, role: m.role, lead: m.isLead })), projects: d.projects.map((p) => p.name) };
    },
  },
  {
    name: "list_departments",
    description: "All departments with head, people count and team count.",
    parameters: obj(),
    run: async (me) => { const r = await listDepartments(me); return { total: r.departments.length, departments: r.departments.map((d) => ({ name: d.name, head: d.headName, people: d.people, teams: d.teams })) }; },
  },
  {
    name: "department_details",
    description: "One department: head, teams with their members, directly assigned people and projects. Pass part of the department name.",
    parameters: { ...obj({ name: S }), required: ["name"] },
    run: async (me, a) => {
      const n = str(a.name).toLowerCase();
      const hit = (await listDepartments(me)).departments.find((d) => d.name.toLowerCase().includes(n));
      if (!hit) return { error: "No department with that name is visible to this user." };
      const d = await departmentDetail(me, hit.id);
      return { name: d.name, head: d.head?.name ?? null, stats: d.stats, teams: d.teams.map((t) => ({ name: t.name, members: t.members.map((m) => m.name) })), directMembers: d.direct.map((m) => m.name), projects: d.projects.map((p) => p.name) };
    },
  },
  {
    name: "list_projects",
    description: "Projects the user can see with health, progress, due date, owner and task counts.",
    parameters: obj(),
    run: async (me) => {
      const r = await listProjects(me);
      return { total: r.projects.length, projects: r.projects.map((p) => ({ name: p.name, status: p.status, health: p.health, reason: p.reason, progressPercent: p.progress, tasksDone: p.done, tasksTotal: p.total, overdue: p.overdue, due: p.dueAt, owner: p.ownerName, people: p.memberCount })) };
    },
  },
  {
    name: "report_exports",
    description: "Recent report exports: who exported what, the format, row count and time. Admins see everyone's, others see their own.",
    parameters: obj(),
    run: async (me) => (await exportHistory(me)).exports.map((e) => ({ by: e.by, report: e.type, format: e.format, rows: e.rows, at: e.at })),
  },
  {
    name: "my_meetings",
    description: "Meetings the user hosts or is invited to: upcoming and recent past.",
    parameters: obj(),
    run: async (me) => {
      const r = await listMeetings(me);
      const m = (x: (typeof r.upcoming)[number]) => ({ title: x.title, type: x.kind, start: x.startAt, minutes: x.durationMin, host: x.hostName, people: x.people });
      return { upcoming: r.upcoming.slice(0, 10).map(m), past: r.past.slice(0, 5).map(m) };
    },
  },
];

export const TOOL_SCHEMAS: ToolSchema[] = TOOLS.map((t) => ({ type: "function", function: { name: t.name, description: t.description, parameters: t.parameters } }));