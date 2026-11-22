import type { Status } from "../tasks/tasksData";

export type ProjectStatus = "PLANNING" | "ACTIVE" | "ON_HOLD" | "COMPLETED";
export type Visibility = "PRIVATE" | "COMPANY";
export type Health = "AT_RISK" | "ON_TRACK" | "PAUSED" | "PLANNING" | "DONE";

export type Milestone = { id: string; name: string; dueOff: number; done: boolean };
export type ProjectTask = {
  id: string;
  key: string;
  title: string;
  assignee: string; // person id
  status: Status;
  dueOff: number | null;
};
export type ProjectEvent = { id: string; who: string; text: string; when: string };

export type Project = {
  id: string;
  key: string;
  name: string;
  description: string;
  status: ProjectStatus;
  visibility: Visibility;
  ownerId: string;
  teamIds: string[];
  memberIds: string[]; // person ids
  startOff: number; // days from today. Negative = already started.
  dueOff: number;
  total: number;
  done: number;
  overdue: number;
  review: number;
  milestones: Milestone[];
  tasks: ProjectTask[];
  activity: ProjectEvent[];
};

export const PROJECT_STATUS_LABEL: Record<ProjectStatus, string> = {
  PLANNING: "Planning",
  ACTIVE: "Active",
  ON_HOLD: "On hold",
  COMPLETED: "Completed",
};

export const HEALTH_UI: Record<
  Health,
  { label: string; cls: string; dot: string; bar: string }
> = {
  AT_RISK: { label: "At risk", cls: "bg-danger-soft text-danger", dot: "bg-danger", bar: "bg-danger" },
  ON_TRACK: { label: "On track", cls: "bg-success-soft text-success", dot: "bg-success", bar: "bg-st-verified" },
  PAUSED: { label: "On hold", cls: "bg-st-closed-soft text-st-closed", dot: "bg-st-closed", bar: "bg-st-closed" },
  PLANNING: { label: "Planning", cls: "bg-st-queued-soft text-st-queued", dot: "bg-st-queued", bar: "bg-st-queued" },
  DONE: { label: "Completed", cls: "bg-st-closed-soft text-st-closed", dot: "bg-fg-muted", bar: "bg-fg-muted" },
};

export const HEALTH_ORDER: Health[] = ["AT_RISK", "ON_TRACK", "PLANNING", "PAUSED", "DONE"];

export const progressOf = (p: Project) => (p.total ? Math.round((p.done / p.total) * 100) : 0);

/* Percent of the planned time that has passed */
export function scheduleOf(p: Project) {
  const span = p.dueOff - p.startOff;
  if (span <= 0) return 100;
  const elapsed = Math.min(Math.max(-p.startOff, 0), span);
  return Math.round((elapsed / span) * 100);
}

/* Health is calculated from the numbers. Nobody types it in. */
export function healthOf(p: Project): Health {
  if (p.status === "COMPLETED") return "DONE";
  if (p.status === "ON_HOLD") return "PAUSED";
  if (p.status === "PLANNING") return "PLANNING";
  if (p.overdue > 0 || p.dueOff < 0 || progressOf(p) < scheduleOf(p) - 20) return "AT_RISK";
  return "ON_TRACK";
}

export function healthReason(p: Project): string {
  const h = healthOf(p);
  if (h !== "AT_RISK") return "";
  if (p.dueOff < 0) return "Past its due date";
  if (p.overdue > 0) return `${p.overdue} overdue ${p.overdue === 1 ? "task" : "tasks"}`;
  return "Work is behind schedule";
}

/* p1 is replaced by the signed-in user when the page loads. */
export const PROJECTS: Project[] = [
  {
    id: "pr-fac",
    key: "FAC",
    name: "Facilities",
    description: "Day-to-day upkeep, inspections and repairs across all sites.",
    status: "ACTIVE",
    visibility: "COMPANY",
    ownerId: "p2",
    teamIds: ["t-fac"],
    memberIds: ["p1", "p2", "p3", "p5"],
    startOff: -45,
    dueOff: 21,
    total: 20,
    done: 14,
    overdue: 1,
    review: 3,
    milestones: [
      { id: "m1", name: "Monthly checks cycle", dueOff: -7, done: true },
      { id: "m2", name: "Generator service", dueOff: 8, done: false },
      { id: "m3", name: "Year-end handover", dueOff: 21, done: false },
    ],
    tasks: [
      { id: "t-482", key: "ARG-482", title: "Monthly safety check", assignee: "p2", status: "AWAITING_VERIFICATION", dueOff: 0 },
      { id: "t-479", key: "ARG-479", title: "Generator room inspection", assignee: "p3", status: "AWAITING_VERIFICATION", dueOff: 1 },
      { id: "t-468", key: "ARG-468", title: "Fire extinguisher check", assignee: "p2", status: "IN_FOCUS", dueOff: 0 },
      { id: "t-455", key: "ARG-455", title: "Lift maintenance report", assignee: "p2", status: "COMMITTED", dueOff: 5 },
      { id: "t-447", key: "ARG-447", title: "Replace lobby bulbs", assignee: "p3", status: "QUEUED", dueOff: -3 },
    ],
    activity: [
      { id: "a1", who: "p2", text: "submitted proof for Monthly safety check", when: "18m ago" },
      { id: "a2", who: "p1", text: "verified Fire extinguisher check", when: "1h ago" },
      { id: "a3", who: "p3", text: "started focus on Generator room inspection", when: "2h ago" },
    ],
  },
  {
    id: "pr-fin",
    key: "FIN",
    name: "Finance ops",
    description: "Invoices, reconciliation and the month-end close.",
    status: "ACTIVE",
    visibility: "PRIVATE",
    ownerId: "p6",
    teamIds: ["t-fin"],
    memberIds: ["p1", "p4", "p6"],
    startOff: -30,
    dueOff: 35,
    total: 15,
    done: 6,
    overdue: 0,
    review: 1,
    milestones: [
      { id: "m1", name: "October close", dueOff: -20, done: true },
      { id: "m2", name: "Vendor reconciliation", dueOff: 12, done: false },
      { id: "m3", name: "November close", dueOff: 35, done: false },
    ],
    tasks: [
      { id: "t-471", key: "ARG-471", title: "Vendor invoice reconciliation", assignee: "p4", status: "AWAITING_VERIFICATION", dueOff: 2 },
      { id: "t-451", key: "ARG-451", title: "Update vendor contact list", assignee: "p4", status: "QUEUED", dueOff: 9 },
      { id: "t-440", key: "ARG-440", title: "Review monthly expense report", assignee: "p1", status: "COMMITTED", dueOff: 2 },
    ],
    activity: [
      { id: "a1", who: "p4", text: "submitted proof for Vendor invoice reconciliation", when: "3h ago" },
      { id: "a2", who: "p6", text: "assigned Update vendor contact list", when: "Yesterday" },
    ],
  },
  {
    id: "pr-aud",
    key: "AUD",
    name: "Site audit",
    description: "Quarterly audit photos, safety register and compliance records.",
    status: "ACTIVE",
    visibility: "COMPANY",
    ownerId: "p7",
    teamIds: ["t-aud"],
    memberIds: ["p7", "p3", "p2", "p5"],
    startOff: -40,
    dueOff: 10,
    total: 9,
    done: 2,
    overdue: 2,
    review: 0,
    milestones: [
      { id: "m1", name: "Photo collection", dueOff: -5, done: false },
      { id: "m2", name: "Auditor review", dueOff: 10, done: false },
    ],
    tasks: [
      { id: "t-465", key: "ARG-465", title: "Site photos for audit", assignee: "p5", status: "REJECTED", dueOff: -1 },
      { id: "t-460", key: "ARG-460", title: "Quarterly audit photos", assignee: "p3", status: "PROOF_REQUIRED", dueOff: 3 },
      { id: "t-418", key: "ARG-418", title: "Parking lot lighting audit", assignee: "p2", status: "CLOSED", dueOff: -14 },
    ],
    activity: [
      { id: "a1", who: "p7", text: "asked for changes on Site photos for audit", when: "5h ago" },
      { id: "a2", who: "p3", text: "committed to Quarterly audit photos", when: "Yesterday" },
    ],
  },
  {
    id: "pr-ven",
    key: "VEN",
    name: "Vendor renewals",
    description: "Renew and renegotiate vendor contracts before they lapse.",
    status: "ACTIVE",
    visibility: "COMPANY",
    ownerId: "p6",
    teamIds: ["t-vnd"],
    memberIds: ["p4", "p5", "p6"],
    startOff: -12,
    dueOff: 40,
    total: 8,
    done: 3,
    overdue: 0,
    review: 0,
    milestones: [
      { id: "m1", name: "Shortlist vendors", dueOff: 5, done: false },
      { id: "m2", name: "Sign renewals", dueOff: 40, done: false },
    ],
    tasks: [{ id: "t-412", key: "ARG-412", title: "Annual insurance renewal", assignee: "p5", status: "QUEUED", dueOff: 14 }],
    activity: [{ id: "a1", who: "p6", text: "created the project", when: "12 days ago" }],
  },
  {
    id: "pr-reg",
    key: "REG",
    name: "Safety register",
    description: "Keep the safety register complete and signed off.",
    status: "ON_HOLD",
    visibility: "COMPANY",
    ownerId: "p7",
    teamIds: ["t-aud"],
    memberIds: ["p7", "p2"],
    startOff: -60,
    dueOff: 30,
    total: 12,
    done: 10,
    overdue: 0,
    review: 0,
    milestones: [{ id: "m1", name: "Final sign-off", dueOff: 30, done: false }],
    tasks: [],
    activity: [{ id: "a1", who: "p7", text: "put the project on hold", when: "3 days ago" }],
  },
  {
    id: "pr-onb",
    key: "ONB",
    name: "Onboarding 2027",
    description: "Prepare checklists and training for the January intake.",
    status: "PLANNING",
    visibility: "PRIVATE",
    ownerId: "p1",
    teamIds: [],
    memberIds: ["p1", "p2"],
    startOff: 14,
    dueOff: 70,
    total: 0,
    done: 0,
    overdue: 0,
    review: 0,
    milestones: [{ id: "m1", name: "Checklist draft", dueOff: 28, done: false }],
    tasks: [],
    activity: [{ id: "a1", who: "p1", text: "created the project", when: "2 days ago" }],
  },
  {
    id: "pr-lob",
    key: "LOB",
    name: "Lobby refresh",
    description: "Lighting, signage and seating for the main lobby.",
    status: "COMPLETED",
    visibility: "COMPANY",
    ownerId: "p2",
    teamIds: ["t-fac"],
    memberIds: ["p2", "p3"],
    startOff: -80,
    dueOff: -12,
    total: 11,
    done: 11,
    overdue: 0,
    review: 0,
    milestones: [{ id: "m1", name: "Handover", dueOff: -12, done: true }],
    tasks: [],
    activity: [{ id: "a1", who: "p2", text: "marked the project completed", when: "12 days ago" }],
  },
];