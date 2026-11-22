export type ProofType = "IMAGE" | "TEXT" | "FILE" | "VOICE";

export type QueueItem = {
  id: string;
  task: string;
  person: string;
  project: string;
  submitted: string;
  proof: ProofType;
};

export const QUEUE: QueueItem[] = [
  { id: "t-482", task: "Monthly safety check", person: "Rahul", project: "Facilities", submitted: "18m ago", proof: "IMAGE" },
  { id: "t-479", task: "Generator room inspection", person: "Naman", project: "Facilities", submitted: "1h ago", proof: "IMAGE" },
  { id: "t-471", task: "Vendor invoice reconciliation", person: "Priya", project: "Finance ops", submitted: "3h ago", proof: "FILE" },
];

/* ---------- Date range ---------- */
export type Range = "today" | "7d" | "30d";

export const RANGES: { id: Range; label: string }[] = [
  { id: "today", label: "Today" },
  { id: "7d", label: "7 days" },
  { id: "30d", label: "30 days" },
];

// Only numbers that depend on time change with the range
export const RANGE_DATA: Record<
  Range,
  { verified: number; verifiedNote: string; avgVerify: string; firstPass: number; onTime: number }
> = {
  today: { verified: 4, verifiedNote: "Since midnight", avgVerify: "2h 10m", firstPass: 100, onTime: 100 },
  "7d": { verified: 18, verifiedNote: "92% passed first time", avgVerify: "4h 05m", firstPass: 92, onTime: 88 },
  "30d": { verified: 71, verifiedNote: "89% passed first time", avgVerify: "5h 30m", firstPass: 89, onTime: 84 },
};

export const CURRENT = { open: 42, openNote: "5 added this week", overdue: 2 };

/* ---------- Needs attention ---------- */
export type Attention = {
  id: string;
  text: string;
  detail: string;
  path: string;
  level: "danger" | "warning";
};

export const ATTENTION: Attention[] = [
  { id: "a1", text: "2 tasks are overdue", detail: "Oldest is 3 days late", path: "/tasks?filter=overdue", level: "danger" },
  { id: "a2", text: "1 task was rejected twice", detail: "Site photos, assigned to Priya", path: "/tasks?filter=rejected", level: "warning" },
  { id: "a3", text: "1 person has nothing assigned", detail: "Aman has an empty queue", path: "/team", level: "warning" },
];

/* ---------- Status ---------- */
export const STATUS = [
  { label: "Queued", count: 12, bar: "bg-st-queued", dot: "bg-st-queued" },
  { label: "In focus", count: 9, bar: "bg-st-focus", dot: "bg-st-focus" },
  { label: "Proof required", count: 6, bar: "bg-st-proof", dot: "bg-st-proof" },
  { label: "Awaiting verification", count: 3, bar: "bg-st-blocked", dot: "bg-st-blocked" },
  { label: "Verified", count: 18, bar: "bg-st-verified", dot: "bg-st-verified" },
];

/* ---------- Workload ---------- */
export const TEAM = [
  { name: "Rahul", role: "Manager", open: 8, online: true },
  { name: "Naman", role: "Employee", open: 11, online: true },
  { name: "Priya", role: "Employee", open: 6, online: false },
  { name: "Aman", role: "Employee", open: 0, online: false },
];

export const DEPARTMENTS = [
  { name: "Operations", people: 3, open: 19 },
  { name: "Finance", people: 2, open: 6 },
  { name: "Site audit", people: 1, open: 0 },
];

/* ---------- Projects and deadlines ---------- */
export const PROJECTS = [
  { name: "Facilities", done: 14, total: 20, due: "Due 30 Nov" },
  { name: "Finance ops", done: 6, total: 15, due: "Due 12 Dec" },
  { name: "Site audit", done: 2, total: 9, due: "Due 20 Dec" },
];

export const DEADLINES = [
  { id: "d1", task: "Fire extinguisher check", person: "Rahul", when: "Today", urgent: true },
  { id: "d2", task: "Vendor invoice reconciliation", person: "Priya", when: "Tomorrow", urgent: false },
  { id: "d3", task: "Quarterly audit photos", person: "Naman", when: "Mon, 10 Nov", urgent: false },
  { id: "d4", task: "Lift maintenance report", person: "Rahul", when: "Wed, 12 Nov", urgent: false },
];

/* ---------- Activity ---------- */
export type ActivityKind = "proof" | "assign" | "other";

export type ActivityItem = {
  who: string;
  what: string;
  target: string;
  time: string;
  kind: ActivityKind;
};

export const ACTIVITY: ActivityItem[] = [
  { who: "Rahul", what: "submitted proof for", target: "Monthly safety check", time: "18m", kind: "proof" },
  { who: "You", what: "verified", target: "Fire extinguisher check", time: "1h", kind: "proof" },
  { who: "Naman", what: "started focus on", target: "Generator room inspection", time: "2h", kind: "other" },
  { who: "You", what: "assigned", target: "Vendor invoice reconciliation to Priya", time: "3h", kind: "assign" },
  { who: "Priya", what: "was asked for changes on", target: "Site photos", time: "5h", kind: "proof" },
];

export const ACTIVITY_FILTERS: { id: "all" | ActivityKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "proof", label: "Proofs" },
  { id: "assign", label: "Assignments" },
];

/* ---------- Plan usage (later: from Company.plan, maxUsers, maxManagers) ---------- */
export const PLAN = {
  name: "Free",
  seatsUsed: 3,
  seatsMax: 3,
  managersUsed: 1,
  managersMax: 1,
};

/* ---------- Setup checklist ---------- */
export type SetupStep = { id: string; label: string; desc: string; path: string; done: boolean };

export const SETUP: SetupStep[] = [
  { id: "ws", label: "Create your workspace", desc: "Your company address is ready.", path: "", done: true },
  { id: "invite", label: "Invite your team", desc: "Add managers and employees by email.", path: "/team?invite=1", done: false },
  { id: "dept", label: "Create a department", desc: "Group people, for example Operations.", path: "/departments?new=1", done: false },
  { id: "task", label: "Assign your first task", desc: "Choose if proof is required.", path: "/tasks?new=1", done: false },
];

export const AUDIENCES = [
  { id: "all", label: "Everyone" },
  { id: "managers", label: "Managers" },
  { id: "employees", label: "Employees" },
];