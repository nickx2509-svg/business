export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
/* date = calendar date (due dates). day = a moment shown as a date. datetime = a moment shown with the time. */
export type ColType = "text" | "number" | "date" | "day" | "datetime";
export type Col = { key: string; label: string; type: ColType; width: number; on: boolean };
export type Cell = string | number | Date | null;
export type Row = Record<string, Cell>;
export type ReportType = "tasks" | "people" | "teams" | "departments" | "projects" | "worklog";

export type ReportDef = {
  id: ReportType; label: string; desc: string; roles: Role[];
  scoped: boolean; dateLabel: string | null; statusFilter: boolean; columns: Col[];
};

const c = (key: string, label: string, type: ColType, width: number, on = false): Col => ({ key, label, type, width, on });
const ALL: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];
const STAFF: Role[] = ["ADMIN", "MANAGER"];

export const STATUS_LABEL: Record<string, string> = {
  QUEUED: "Queued", COMMITTED: "Committed", IN_FOCUS: "In focus", PROOF_REQUIRED: "Proof required",
  AWAITING_VERIFICATION: "Awaiting verification", VERIFIED: "Verified", REJECTED: "Changes requested", CLOSED: "Closed",
};
export const HEALTH_LABEL: Record<string, string> = { AT_RISK: "Needs attention", ON_TRACK: "On track", PLANNING: "Planning", PAUSED: "On hold", DONE: "Completed" };

export const REPORTS: ReportDef[] = [
  {
    id: "tasks", label: "Tasks", desc: "Every task with its status, owner and dates.", roles: ALL, scoped: true, dateLabel: "creation date", statusFilter: true,
    columns: [
      c("key", "ID", "text", 10, true), c("title", "Title", "text", 36, true), c("status", "Status", "text", 20, true), c("priority", "Priority", "text", 12, true),
      c("assignee", "Assigned to", "text", 22, true), c("createdBy", "Created by", "text", 22), c("project", "Project", "text", 22),
      c("due", "Due date", "date", 14, true), c("overdue", "Overdue", "text", 10, true), c("created", "Created", "day", 14),
      c("verifiedOn", "Verified on", "day", 14), c("verifiedBy", "Verified by", "text", 20), c("proof", "Proof required", "text", 12),
    ],
  },
  {
    id: "worklog", label: "Task work log", desc: "Who did what on each task, in time order.", roles: ALL, scoped: true, dateLabel: "activity date", statusFilter: false,
    columns: [
      c("when", "When", "datetime", 20, true), c("key", "Task", "text", 10, true), c("title", "Task title", "text", 32, true),
      c("person", "Person", "text", 22, true), c("kind", "Type", "text", 12, true), c("text", "Activity", "text", 48, true),
    ],
  },
  {
    id: "people", label: "People", desc: "Everyone with role, position, workload and activity.", roles: STAFF, scoped: true, dateLabel: null, statusFilter: false,
    columns: [
      c("name", "Name", "text", 24, true), c("email", "Email", "text", 30), c("position", "Position", "text", 22, true), c("role", "Role", "text", 12, true),
      c("department", "Department", "text", 20, true), c("teams", "Teams", "text", 26), c("status", "Status", "text", 10),
      c("joined", "Joined", "day", 14), c("open", "Open tasks", "number", 11, true), c("overdue", "Overdue", "number", 11, true),
      c("verified30", "Verified (30 days)", "number", 14, true), c("lastActive", "Last active", "datetime", 20),
    ],
  },
  {
    id: "teams", label: "Teams", desc: "Each team with its lead, size and workload.", roles: STAFF, scoped: false, dateLabel: null, statusFilter: false,
    columns: [
      c("name", "Team", "text", 24, true), c("department", "Department", "text", 20, true), c("lead", "Lead", "text", 22, true),
      c("members", "People", "number", 10, true), c("open", "Open tasks", "number", 11, true), c("overdue", "Overdue", "number", 11, true), c("verified30", "Verified (30 days)", "number", 14, true),
    ],
  },
  {
    id: "departments", label: "Departments", desc: "Each department with its head, teams and workload.", roles: ["ADMIN"], scoped: false, dateLabel: null, statusFilter: false,
    columns: [
      c("name", "Department", "text", 24, true), c("head", "Head", "text", 22, true), c("people", "People", "number", 10, true), c("teams", "Teams", "number", 10, true),
      c("open", "Open tasks", "number", 11, true), c("overdue", "Overdue", "number", 11, true), c("verified30", "Verified (30 days)", "number", 14, true),
    ],
  },
  {
    id: "projects", label: "Projects", desc: "Progress, health and deadlines of each project.", roles: STAFF, scoped: false, dateLabel: "due date", statusFilter: false,
    columns: [
      c("name", "Project", "text", 28, true), c("key", "Key", "text", 8), c("status", "Status", "text", 12), c("health", "Health", "text", 16, true),
      c("owner", "Owner", "text", 22, true), c("start", "Start", "date", 14), c("due", "Due date", "date", 14, true),
      c("total", "Tasks", "number", 9, true), c("done", "Done", "number", 9, true), c("progress", "Progress %", "number", 11, true),
      c("overdue", "Overdue", "number", 10), c("members", "People", "number", 9),
    ],
  },
];

export const byId = (id: unknown) => REPORTS.find((r) => r.id === id);