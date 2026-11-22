import { DEPARTMENTS, PEOPLE, ROLE_LABEL, TEAMS, type Person, type Role } from "../team/teamData";
import { HEALTH_UI, PROJECTS, PROJECT_STATUS_LABEL, healthOf, progressOf } from "../projects/projectsData";
import {
  DONE,
  DUMMY_TASKS,
  PRIORITY_LABEL,
  PROOF_LABEL,
  STATUS_META,
  STATUS_ORDER,
  type Status,
  type Task,
} from "../tasks/tasksData";
import { ago, isSelfAssigned } from "../tasks/taskFlow";

/* ------------------------------ types ------------------------------ */
export type ReportType = "tasks" | "people" | "teams" | "departments" | "projects" | "work";
export type Range = "7d" | "30d" | "90d" | "all";
export type Format = "excel" | "pdf" | "word" | "csv";
export type Col = { key: string; label: string; align?: "right" };
export type ReportDoc = {
  title: string;
  subtitle: string;
  summary: { label: string; value: string }[];
  columns: Col[];
  rows: Record<string, string>[];
  note?: string;
};
export type Ctx = { userName: string; userEmail: string; role: string | null | undefined };
export type ScopeOption = { group?: string; value: string; label: string };

export const REPORTS: { id: ReportType; label: string; desc: string; employee: boolean }[] = [
  { id: "tasks", label: "Tasks", desc: "Status, owners and due dates", employee: true },
  { id: "people", label: "People", desc: "Roles, teams and workload", employee: false },
  { id: "teams", label: "Teams", desc: "Leads, members and delivery", employee: false },
  { id: "departments", label: "Departments", desc: "Heads, people and open work", employee: false },
  { id: "projects", label: "Projects", desc: "Health, progress and deadlines", employee: false },
  { id: "work", label: "Task work log", desc: "Proof and history of one task", employee: true },
];

export const RANGES: { id: Range; label: string }[] = [
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
  { id: "90d", label: "90 days" },
  { id: "all", label: "All" },
];
const RANGE_DAYS: Record<Range, number> = { "7d": 7, "30d": 30, "90d": 90, all: Infinity };

/* ------------------------------ helpers ------------------------------ */
const first = (n: string) => n.trim().split(/\s+/)[0];
const splitScope = (s: string): [string, string] => {
  const i = s.indexOf(":");
  return i < 0 ? [s, ""] : [s.slice(0, i), s.slice(i + 1)];
};
const dueText = (d: number | null) =>
  d === null ? "No date" : d === 0 ? "Today" : d === 1 ? "Tomorrow" : d < 0 ? `${-d} ${-d === 1 ? "day" : "days"} overdue` : `In ${d} days`;
const stat = (label: string, value: string | number) => ({ label, value: String(value) });
const sum = <T,>(a: T[], f: (x: T) => number) => a.reduce((n, x) => n + f(x), 0);
const deptName = (id: string) => DEPARTMENTS.find((d) => d.id === id)?.name ?? "None";

function peopleFor(ctx: Ctx): Person[] {
  const myRole: Role = ctx.role === "ADMIN" || ctx.role === "MANAGER" ? ctx.role : "EMPLOYEE";
  return PEOPLE.map((p) => (p.id === "p1" ? { ...p, name: ctx.userName, email: ctx.userEmail, role: myRole } : p));
}

function tasksFor(ctx: Ctx): Task[] {
  const list = DUMMY_TASKS.map((t) => ({
    ...t,
    assignee: t.assignee === "ME" ? ctx.userName : t.assignee,
    createdBy: t.createdBy === "ME" ? ctx.userName : t.createdBy,
  }));
  // Employees only ever report on their own work (the server must enforce this too)
  return ctx.role === "EMPLOYEE" ? list.filter((t) => t.assignee === ctx.userName) : list;
}

const isLate = (t: Task) => t.dueIn !== null && t.dueIn < 0 && !DONE.includes(t.status);
const tasksOfPerson = (p: Person, tasks: Task[], ctx: Ctx) =>
  tasks.filter((t) => (p.id === "p1" ? t.assignee === ctx.userName : t.assignee === first(p.name)));

const TASK_COLS: Col[] = [
  { key: "key", label: "Key" },
  { key: "title", label: "Task" },
  { key: "status", label: "Status" },
  { key: "priority", label: "Priority" },
  { key: "assignee", label: "Assignee" },
  { key: "project", label: "Project" },
  { key: "due", label: "Due" },
  { key: "proof", label: "Proof" },
];

const taskRows = (list: Task[]) =>
  list.map((t) => ({
    key: t.key,
    title: t.title,
    status: STATUS_META[t.status].label,
    priority: PRIORITY_LABEL[t.priority],
    assignee: t.assignee,
    project: t.project,
    due: dueText(t.dueIn),
    proof: t.proof ? PROOF_LABEL[t.proof] : "None",
  }));

function taskStats(list: Task[]) {
  const done = list.filter((t) => DONE.includes(t.status)).length;
  return [
    stat("Tasks", list.length),
    stat("Completed", done),
    stat("Overdue", list.filter(isLate).length),
    stat("Awaiting verification", list.filter((t) => t.status === "AWAITING_VERIFICATION").length),
    stat("Completion rate", list.length ? `${Math.round((done / list.length) * 100)}%` : "–"),
  ];
}

/* ------------------------------ scope choices ------------------------------ */
export function scopeOptions(type: ReportType, ctx: Ctx): ScopeOption[] {
  const people = peopleFor(ctx);
  switch (type) {
    case "tasks": {
      const projects = Array.from(new Set(tasksFor(ctx).map((t) => t.project)));
      return [
        { value: "all", label: ctx.role === "EMPLOYEE" ? "All my tasks" : "All tasks" },
        ...projects.map((p) => ({ group: "Project", value: `project:${p}`, label: p })),
        ...(ctx.role === "EMPLOYEE" ? [] : people.map((p) => ({ group: "Person", value: `person:${p.id}`, label: p.name }))),
        ...STATUS_ORDER.map((s) => ({ group: "Status", value: `status:${s}`, label: STATUS_META[s].label })),
      ];
    }
    case "people":
      return [
        { value: "all", label: "Everyone" },
        ...DEPARTMENTS.map((d) => ({ group: "Department", value: `dept:${d.id}`, label: d.name })),
        ...TEAMS.map((t) => ({ group: "Team", value: `team:${t.id}`, label: t.name })),
        ...people.map((p) => ({ group: "One person (their tasks)", value: `person:${p.id}`, label: p.name })),
      ];
    case "teams":
      return [{ value: "all", label: "All teams" }, ...TEAMS.map((t) => ({ group: "One team (its members)", value: `team:${t.id}`, label: t.name }))];
    case "departments":
      return [
        { value: "all", label: "All departments" },
        ...DEPARTMENTS.map((d) => ({ group: "One department (its people)", value: `dept:${d.id}`, label: d.name })),
      ];
    case "projects":
      return [
        { value: "all", label: "All projects" },
        ...PROJECTS.map((p) => ({ group: "One project (its tasks)", value: `project:${p.id}`, label: p.name })),
      ];
    case "work":
      return tasksFor(ctx).map((t) => ({ value: `task:${t.id}`, label: `${t.key} · ${t.title}` }));
  }
}

export const defaultScope = (type: ReportType, ctx: Ctx) => scopeOptions(type, ctx)[0]?.value ?? "all";

/* ------------------------------ builders ------------------------------ */
export function buildReport(type: ReportType, scope: string, range: Range, ctx: Ctx): ReportDoc {
  const people = peopleFor(ctx);
  const byId = (id?: string | null) => people.find((p) => p.id === id);
  const [kind, val] = splitScope(scope);

  /* ---- Tasks ---- */
  if (type === "tasks") {
    let list = tasksFor(ctx);
    let sub = ctx.role === "EMPLOYEE" ? "My tasks" : "All tasks";
    if (kind === "project") {
      list = list.filter((t) => t.project === val);
      sub = `Project: ${val}`;
    } else if (kind === "person") {
      const p = byId(val);
      if (p) {
        list = tasksOfPerson(p, list, ctx);
        sub = `Person: ${p.name}`;
      }
    } else if (kind === "status") {
      list = list.filter((t) => t.status === (val as Status));
      sub = `Status: ${STATUS_META[val as Status]?.label ?? val}`;
    }
    const days = RANGE_DAYS[range];
    if (days !== Infinity) {
      list = list.filter((t) => t.dueIn === null || t.dueIn >= -days);
      sub += ` · due in the last ${days} days or later`;
    }
    return { title: "Task report", subtitle: sub, summary: taskStats(list), columns: TASK_COLS, rows: taskRows(list) };
  }

  /* ---- People ---- */
  if (type === "people") {
    if (kind === "person") {
      const p = byId(val);
      const list = p ? tasksOfPerson(p, tasksFor(ctx), ctx) : [];
      return {
        title: p ? `Tasks of ${p.name}` : "Person report",
        subtitle: p ? `${p.title} · ${deptName(p.departmentId)}` : "Person not found",
        summary: taskStats(list),
        columns: TASK_COLS,
        rows: taskRows(list),
      };
    }
    let list = people;
    let sub = "Everyone";
    if (kind === "dept") {
      list = people.filter((p) => p.departmentId === val);
      sub = `Department: ${deptName(val)}`;
    } else if (kind === "team") {
      const t = TEAMS.find((x) => x.id === val);
      list = people.filter((p) => t?.memberIds.includes(p.id));
      sub = `Team: ${t?.name ?? ""}`;
    }
    return {
      title: "People report",
      subtitle: sub,
      summary: [
        stat("People", list.length),
        stat("Managers and admins", list.filter((p) => p.role !== "EMPLOYEE").length),
        stat("Open tasks", sum(list, (p) => p.open)),
        stat("Overdue", sum(list, (p) => p.overdue)),
        stat("Verified (30 days)", sum(list, (p) => p.verified30)),
      ],
      columns: [
        { key: "name", label: "Name" },
        { key: "email", label: "Email" },
        { key: "position", label: "Position" },
        { key: "role", label: "Role" },
        { key: "department", label: "Department" },
        { key: "teams", label: "Teams" },
        { key: "open", label: "Open", align: "right" },
        { key: "overdue", label: "Overdue", align: "right" },
        { key: "verified", label: "Verified (30d)", align: "right" },
      ],
      rows: list.map((p) => ({
        name: p.name,
        email: p.email,
        position: p.title,
        role: ROLE_LABEL[p.role],
        department: deptName(p.departmentId),
        teams: TEAMS.filter((t) => t.memberIds.includes(p.id)).map((t) => t.name).join("; ") || "None",
        open: String(p.open),
        overdue: String(p.overdue),
        verified: String(p.verified30),
      })),
    };
  }

  /* ---- Teams ---- */
  if (type === "teams") {
    if (kind === "team") {
      const t = TEAMS.find((x) => x.id === val);
      const members = (t?.memberIds ?? []).map(byId).filter((p): p is Person => !!p);
      return {
        title: t ? `Team: ${t.name}` : "Team report",
        subtitle: t ? `${deptName(t.departmentId)} · Lead: ${byId(t.leadId)?.name ?? "None"}` : "Team not found",
        summary: [
          stat("Members", members.length),
          stat("Open tasks", sum(members, (p) => p.open)),
          stat("Overdue", sum(members, (p) => p.overdue)),
          stat("On time", t?.onTime ? `${t.onTime}%` : "–"),
        ],
        columns: [
          { key: "name", label: "Name" },
          { key: "position", label: "Position" },
          { key: "role", label: "Role" },
          { key: "lead", label: "Team lead" },
          { key: "open", label: "Open", align: "right" },
          { key: "overdue", label: "Overdue", align: "right" },
          { key: "verified", label: "Verified (30d)", align: "right" },
        ],
        rows: members.map((p) => ({
          name: p.name,
          position: p.title,
          role: ROLE_LABEL[p.role],
          lead: p.id === t?.leadId ? "Yes" : "",
          open: String(p.open),
          overdue: String(p.overdue),
          verified: String(p.verified30),
        })),
      };
    }
    const rows = TEAMS.map((t) => {
      const m = t.memberIds.map(byId).filter((p): p is Person => !!p);
      return {
        team: t.name,
        department: deptName(t.departmentId),
        lead: byId(t.leadId)?.name ?? "None",
        members: String(m.length),
        open: String(sum(m, (p) => p.open)),
        overdue: String(sum(m, (p) => p.overdue)),
        onTime: t.onTime ? `${t.onTime}%` : "–",
        projects: t.projects.map((p) => p.name).join("; ") || "None",
      };
    });
    return {
      title: "Team report",
      subtitle: "All teams",
      summary: [
        stat("Teams", TEAMS.length),
        stat("Without a lead", TEAMS.filter((t) => !t.leadId).length),
        stat("Open tasks", sum(rows, (r) => Number(r.open))),
        stat("Overdue", sum(rows, (r) => Number(r.overdue))),
      ],
      columns: [
        { key: "team", label: "Team" },
        { key: "department", label: "Department" },
        { key: "lead", label: "Lead" },
        { key: "members", label: "Members", align: "right" },
        { key: "open", label: "Open", align: "right" },
        { key: "overdue", label: "Overdue", align: "right" },
        { key: "onTime", label: "On time", align: "right" },
        { key: "projects", label: "Projects" },
      ],
      rows,
    };
  }

  /* ---- Departments ---- */
  if (type === "departments") {
    if (kind === "dept") {
      const d = DEPARTMENTS.find((x) => x.id === val);
      const list = people.filter((p) => p.departmentId === val);
      return {
        title: d ? `Department: ${d.name}` : "Department report",
        subtitle: d ? `Head: ${byId(d.headId)?.name ?? "None"}` : "Department not found",
        summary: [
          stat("People", list.length),
          stat("Teams", TEAMS.filter((t) => t.departmentId === val).length),
          stat("Open tasks", sum(list, (p) => p.open)),
          stat("Overdue", sum(list, (p) => p.overdue)),
        ],
        columns: [
          { key: "name", label: "Name" },
          { key: "position", label: "Position" },
          { key: "role", label: "Role" },
          { key: "teams", label: "Teams" },
          { key: "open", label: "Open", align: "right" },
          { key: "overdue", label: "Overdue", align: "right" },
          { key: "verified", label: "Verified (30d)", align: "right" },
        ],
        rows: list.map((p) => ({
          name: p.name,
          position: p.title,
          role: ROLE_LABEL[p.role],
          teams: TEAMS.filter((t) => t.memberIds.includes(p.id)).map((t) => t.name).join("; ") || "Direct member",
          open: String(p.open),
          overdue: String(p.overdue),
          verified: String(p.verified30),
        })),
      };
    }
    const rows = DEPARTMENTS.map((d) => {
      const list = people.filter((p) => p.departmentId === d.id);
      const dTeams = TEAMS.filter((t) => t.departmentId === d.id);
      const inTeam = new Set(dTeams.flatMap((t) => t.memberIds));
      return {
        department: d.name,
        head: byId(d.headId)?.name ?? "None",
        people: String(list.length),
        teams: String(dTeams.length),
        direct: String(list.filter((p) => !inTeam.has(p.id)).length),
        open: String(sum(list, (p) => p.open)),
        overdue: String(sum(list, (p) => p.overdue)),
      };
    });
    return {
      title: "Department report",
      subtitle: "All departments",
      summary: [
        stat("Departments", DEPARTMENTS.length),
        stat("People", people.length),
        stat("Open tasks", sum(rows, (r) => Number(r.open))),
        stat("Overdue", sum(rows, (r) => Number(r.overdue))),
      ],
      columns: [
        { key: "department", label: "Department" },
        { key: "head", label: "Head" },
        { key: "people", label: "People", align: "right" },
        { key: "teams", label: "Teams", align: "right" },
        { key: "direct", label: "Direct members", align: "right" },
        { key: "open", label: "Open", align: "right" },
        { key: "overdue", label: "Overdue", align: "right" },
      ],
      rows,
    };
  }

  /* ---- Projects ---- */
  if (type === "projects") {
    if (kind === "project") {
      const p = PROJECTS.find((x) => x.id === val);
      return {
        title: p ? `Project: ${p.name}` : "Project report",
        subtitle: p ? `${PROJECT_STATUS_LABEL[p.status]} · Owner: ${byId(p.ownerId)?.name ?? "Unknown"}` : "Project not found",
        summary: p
          ? [
              stat("Progress", `${progressOf(p)}%`),
              stat("Tasks done", `${p.done}/${p.total}`),
              stat("Overdue", p.overdue),
              stat("Health", HEALTH_UI[healthOf(p)].label),
              stat("Due", dueText(p.dueOff)),
            ]
          : [],
        columns: [
          { key: "key", label: "Key" },
          { key: "title", label: "Task" },
          { key: "assignee", label: "Assignee" },
          { key: "status", label: "Status" },
          { key: "due", label: "Due" },
        ],
        rows: (p?.tasks ?? []).map((t) => ({
          key: t.key,
          title: t.title,
          assignee: byId(t.assignee)?.name ?? "Unknown",
          status: STATUS_META[t.status].label,
          due: dueText(t.dueOff),
        })),
        note: p && p.tasks.length < p.total ? `Showing ${p.tasks.length} of ${p.total} tasks (demo data).` : undefined,
      };
    }
    const rows = PROJECTS.map((p) => ({
      key: p.key,
      name: p.name,
      status: PROJECT_STATUS_LABEL[p.status],
      health: HEALTH_UI[healthOf(p)].label,
      owner: byId(p.ownerId)?.name ?? "Unknown",
      progress: `${progressOf(p)}%`,
      tasks: `${p.done}/${p.total}`,
      overdue: String(p.overdue),
      due: dueText(p.dueOff),
      members: String(p.memberIds.length),
    }));
    return {
      title: "Project report",
      subtitle: "All projects",
      summary: [
        stat("Projects", PROJECTS.length),
        stat("At risk", PROJECTS.filter((p) => healthOf(p) === "AT_RISK").length),
        stat("Completed", PROJECTS.filter((p) => p.status === "COMPLETED").length),
        stat("Overdue tasks", sum(PROJECTS, (p) => p.overdue)),
      ],
      columns: [
        { key: "key", label: "Key" },
        { key: "name", label: "Project" },
        { key: "status", label: "Status" },
        { key: "health", label: "Health" },
        { key: "owner", label: "Owner" },
        { key: "progress", label: "Progress", align: "right" },
        { key: "tasks", label: "Tasks done", align: "right" },
        { key: "overdue", label: "Overdue", align: "right" },
        { key: "due", label: "Due" },
        { key: "members", label: "Members", align: "right" },
      ],
      rows,
    };
  }

  /* ---- Task work log ---- */
  const task = tasksFor(ctx).find((t) => t.id === val);
  if (!task) {
    return { title: "Task work log", subtitle: "Choose a task", summary: [], columns: [{ key: "detail", label: "Detail" }], rows: [] };
  }
  const who = (w: string) => (w === "You" ? ctx.userName : w);
  const rows = [
    ...task.proofs.map((p) => ({
      when: ago(p.at),
      who: who(p.by),
      type: "Proof",
      detail: `${p.name} (${p.kind})${p.note ? `: ${p.note}` : ""}`,
    })),
    ...task.events.map((e) => ({
      when: ago(e.at),
      who: who(e.who),
      type: e.kind === "comment" ? "Comment" : "Activity",
      detail: e.text,
    })),
  ];
  return {
    title: `${task.key}: ${task.title}`,
    subtitle: "Task work log",
    summary: [
      stat("Status", STATUS_META[task.status].label),
      stat("Assignee", task.assignee),
      stat("Project", task.project),
      stat("Due", dueText(task.dueIn)),
      stat("Proof items", task.proofs.length),
      stat("Verification", isSelfAssigned(task) ? "Skipped (self-assigned)" : "Manager or admin"),
    ],
    columns: [
      { key: "when", label: "When" },
      { key: "who", label: "Who" },
      { key: "type", label: "Type" },
      { key: "detail", label: "Detail" },
    ],
    rows,
  };
}

/* ------------------------------ exporting ------------------------------ */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* Stops spreadsheet programs from running a cell that starts like a formula */
const safeCell = (s: string) => (/^[=+@]|^-(?!\d)/.test(s) ? `'${s}` : s);

export type ExportOpts = {
  summary: boolean;
  landscape: boolean;
  workspace: string;
  by: string;
  at: string;
  fileBase: string;
};

const CSS =
  "body{font-family:Arial,Helvetica,sans-serif;color:#111;font-size:12px;margin:24px}" +
  "h1{font-size:20px;margin:0 0 4px}.sub{color:#555;margin:0 0 6px}.meta{color:#777;font-size:11px;margin:0 0 16px}" +
  "table{border-collapse:collapse;width:100%}th,td{border:1px solid #cfcfcf;padding:6px 8px;text-align:left;vertical-align:top}" +
  "th{background:#efefec}.r{text-align:right}table.sum{width:auto;margin-bottom:16px}.lab{color:#555}.note{color:#777;margin-top:10px;font-size:11px}";

function bodyHtml(doc: ReportDoc, cols: Col[], o: ExportOpts) {
  const summary =
    o.summary && doc.summary.length
      ? `<table class="sum">${doc.summary.map((s) => `<tr><td class="lab">${esc(s.label)}</td><td><b>${esc(s.value)}</b></td></tr>`).join("")}</table>`
      : "";
  const head = cols.map((c) => `<th${c.align ? ' class="r"' : ""}>${esc(c.label)}</th>`).join("");
  const rows = doc.rows
    .map((r) => `<tr>${cols.map((c) => `<td${c.align ? ' class="r"' : ""}>${esc(r[c.key] ?? "")}</td>`).join("")}</tr>`)
    .join("");
  return (
    `<h1>${esc(doc.title)}</h1><p class="sub">${esc(doc.subtitle)}</p>` +
    `<p class="meta">Workspace: ${esc(o.workspace)} · Generated by ${esc(o.by)} · ${esc(o.at)}</p>` +
    summary +
    `<table><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>` +
    (doc.note ? `<p class="note">${esc(doc.note)}</p>` : "")
  );
}

function download(name: string, mime: string, content: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/* Returns false when the browser blocked the pop-up */
export function exportReport(fmt: Format, doc: ReportDoc, cols: Col[], o: ExportOpts): boolean {
  const page = `@page{size:A4 ${o.landscape ? "landscape" : "portrait"};margin:14mm}`;
  const body = bodyHtml(doc, cols, o);

  if (fmt === "csv") {
    const line = (cells: string[]) => cells.map((c) => `"${safeCell(c).replace(/"/g, '""')}"`).join(",");
    const text = [line(cols.map((c) => c.label)), ...doc.rows.map((r) => line(cols.map((c) => r[c.key] ?? "")))].join("\r\n");
    download(`${o.fileBase}.csv`, "text/csv;charset=utf-8", `\uFEFF${text}`);
    return true;
  }

  if (fmt === "excel") {
    const html =
      `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">` +
      `<head><meta charset="utf-8"><!--[if gte mso 9]><xml><x:ExcelWorkbook><x:ExcelWorksheets><x:ExcelWorksheet><x:Name>Report</x:Name>` +
      `<x:WorksheetOptions><x:DisplayGridlines/></x:WorksheetOptions></x:ExcelWorksheet></x:ExcelWorksheets></x:ExcelWorkbook></xml><![endif]-->` +
      `<style>${CSS}</style></head><body>${body}</body></html>`;
    download(`${o.fileBase}.xls`, "application/vnd.ms-excel", html);
    return true;
  }

  if (fmt === "word") {
    const html =
      `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">` +
      `<head><meta charset="utf-8"><!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View></w:WordDocument></xml><![endif]-->` +
      `<style>${CSS}${page}</style></head><body>${body}</body></html>`;
    download(`${o.fileBase}.doc`, "application/msword", html);
    return true;
  }

  // PDF: open a print-ready page. The user chooses "Save as PDF".
  const w = window.open("", "_blank");
  if (!w) return false;
  w.document.open();
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(o.fileBase)}</title><style>${CSS}${page}</style></head><body>${body}</body></html>`);
  w.document.close();
  setTimeout(() => {
    w.focus();
    w.print();
  }, 300);
  return true;
}