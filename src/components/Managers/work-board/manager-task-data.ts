export type ManagerTaskStatus =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PROOF_SUBMITTED"
  | "BLOCKED"
  | "VERIFIED"
  | "REJECTED"
  | "CLOSED";

export type ManagerTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface ManagerTask {
  _id: string;
  title: string;
  status: ManagerTaskStatus;
  priority: ManagerTaskPriority;

  assignedToUserId?: {
    _id: string;
    name: string;
  };

  projectId?: {
    title: string;
  };

  unit?: string;

  completionPercentage?: number;
  expectedMinutes?: number;

  // ISO date string — real, so the deadline badge can compute
  // "Overdue / Due Today / Due Tomorrow / N days left" itself instead of
  // depending on a pre-formatted label from the API.
  deadline?: string;
}

// NOTE: pure dummy data standing in for GET /api/manager/tasks. Swap this
// import for a real fetch later — every component below reads from
// managerTasks directly, no hook in between.
export const managerTasks: ManagerTask[] = [
  {
    _id: "1",
    title: "Redesign Landing Page",
    status: "IN_FOCUS",
    priority: "HIGH",
    assignedToUserId: { _id: "u1", name: "Riya Sharma" },
    projectId: { title: "Website Revamp" },
    unit: "Design",
    completionPercentage: 75,
    expectedMinutes: 480,
    deadline: "2026-06-25",
  },
  {
    _id: "2",
    title: "Deploy Production Build",
    status: "PROOF_SUBMITTED",
    priority: "HIGH",
    assignedToUserId: { _id: "u2", name: "Ahmed Khan" },
    projectId: { title: "Argus Platform" },
    unit: "Engineering",
    completionPercentage: 100,
    expectedMinutes: 600,
    deadline: "2026-06-22",
  },
  {
    _id: "3",
    title: "Marketing Campaign Assets",
    status: "BLOCKED",
    priority: "MEDIUM",
    assignedToUserId: { _id: "u3", name: "Priya Patel" },
    projectId: { title: "Q3 Campaign" },
    unit: "Marketing",
    completionPercentage: 40,
    expectedMinutes: 300,
    deadline: "2026-06-28",
  },
  {
    _id: "4",
    title: "Dashboard Analytics",
    status: "VERIFIED",
    priority: "LOW",
    assignedToUserId: { _id: "u4", name: "James Park" },
    projectId: { title: "Business OS" },
    unit: "Engineering",
    completionPercentage: 100,
    expectedMinutes: 240,
    deadline: "2026-06-20",
  },
  {
    _id: "5",
    title: "Customer Feedback Review",
    status: "QUEUED",
    priority: "MEDIUM",
    assignedToUserId: { _id: "u5", name: "Sara Khan" },
    projectId: { title: "Customer Success" },
    unit: "Operations",
    completionPercentage: 0,
    expectedMinutes: 120,
    deadline: "2026-06-30",
  },

  // ── added so COMMITTED has something to show too — every accordion
  // in the board should render at least one card
  {
    _id: "6",
    title: "API Rate Limit Review",
    status: "COMMITTED",
    priority: "MEDIUM",
    assignedToUserId: { _id: "u2", name: "Ahmed Khan" },
    projectId: { title: "Argus Platform" },
    unit: "Engineering",
    completionPercentage: 5,
    expectedMinutes: 180,
    deadline: "2026-07-02",
  },

  // ── unassigned example — no project, no unit, no assignee — proves
  // the "No Project / No Unit / Unassigned" fallback actually renders
  {
    _id: "7",
    title: "Ad-hoc Office Request",
    status: "QUEUED",
    priority: "LOW",
    completionPercentage: 0,
    expectedMinutes: 30,
  },
];

// ─────────────────────────────────────────────────────────────────────────
// Manager Work Board tokens. Same idea as the Admin lib/task-status.ts file,
// kept separate so the Manager surface can carry its own signature accent
// (violet, via IN_FOCUS) without touching the Admin palette.
// ─────────────────────────────────────────────────────────────────────────

export const STATUS_LABELS: Record<string, string> = {
  QUEUED: "Queued",
  COMMITTED: "Committed",
  IN_FOCUS: "In Focus",
  PROOF_SUBMITTED: "Awaiting Review",
  BLOCKED: "Blocked",
  VERIFIED: "Verified",
  REJECTED: "Rejected",
  CLOSED: "Closed",
};

// Colors re-separated so nothing collides in hue: gold = committed,
// orange = awaiting review, red = blocked, deeper red = rejected —
// a manager scanning fast should never confuse two different states.
export const STATUS_COLORS: Record<string, string> = {
  QUEUED: "#8A8780",
  COMMITTED: "#D4A85A",
  IN_FOCUS: "#9B80E8", // signature manager accent — violet
  PROOF_SUBMITTED: "#E8884A",
  BLOCKED: "#E86060",
  VERIFIED: "#52C48A",
  REJECTED: "#C24F49",
  CLOSED: "#5F5B55",
};

export type ManagerPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const PRIORITY_LABELS: Record<ManagerPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const PRIORITY_COLORS: Record<ManagerPriority, string> = {
  LOW: "#52C48A",
  MEDIUM: "#E8A030",
  HIGH: "#E86060",
  URGENT: "#C24F49",
};

export function getPriorityStyle(priority: string) {
  const key = (priority as ManagerPriority) ?? "MEDIUM";
  return {
    color: PRIORITY_COLORS[key] ?? PRIORITY_COLORS.MEDIUM,
    label: PRIORITY_LABELS[key] ?? priority,
  };
}
