export type TaskStatus =
  | "IN_FOCUS"
  | "QUEUED"
  | "COMMITTED"
  | "PROOF_SUBMITTED"
  | "BLOCKED"
  | "VERIFIED"
  | "REJECTED"
  | "CLOSED";

export type TaskPriority = "HIGH" | "MEDIUM" | "LOW";

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  unit: string | null;
  assignee: string;
  priority: TaskPriority;
  dueDate: string;
  createdBy: string;
  proofSubmitted: boolean;
}

export const tasks: Task[] = [
  // ─────────────────────────────────────────
  // IN FOCUS
  // ─────────────────────────────────────────

  {
    id: "tsk_001",
    title: "Fix Stripe checkout timeout",
    status: "IN_FOCUS",
    unit: "Engineering",
    assignee: "Priya Patel",
    priority: "HIGH",
    dueDate: "Jun 6",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_002",
    title: "Deploy analytics patch",
    status: "IN_FOCUS",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "HIGH",
    dueDate: "Jun 5",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_003",
    title: "Redesign onboarding flow",
    status: "IN_FOCUS",
    unit: "Design Team",
    assignee: "Naman Jain",
    priority: "MEDIUM",
    dueDate: "Jun 9",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_004",
    title: "Prepare investor metrics",
    status: "IN_FOCUS",
    unit: "Marketing",
    assignee: "James Park",
    priority: "HIGH",
    dueDate: "Jun 7",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_005",
    title: "Warehouse sync testing",
    status: "IN_FOCUS",
    unit: "Operations",
    assignee: "Sara Khan",
    priority: "LOW",
    dueDate: "Jun 12",
    createdBy: "Nick",
    proofSubmitted: false,
  },

  // ─────────────────────────────────────────
  // QUEUED
  // ─────────────────────────────────────────

  {
    id: "tsk_006",
    title: "Create customer churn report",
    status: "QUEUED",
    unit: "Analytics",
    assignee: "Ahmed Khan",
    priority: "MEDIUM",
    dueDate: "Jun 12",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_007",
    title: "Design warehouse dashboard",
    status: "QUEUED",
    unit: "Design Team",
    assignee: "Riya Sharma",
    priority: "LOW",
    dueDate: "Jun 13",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_008",
    title: "Build HR attendance export",
    status: "QUEUED",
    unit: "Engineering",
    assignee: "Priya Patel",
    priority: "MEDIUM",
    dueDate: "Jun 15",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_009",
    title: "Client onboarding assets",
    status: "QUEUED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "Jun 11",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_010",
    title: "Regional payroll audit",
    status: "QUEUED",
    unit: "Finance",
    assignee: "Sara Khan",
    priority: "HIGH",
    dueDate: "Jun 10",
    createdBy: "Nick",
    proofSubmitted: false,
  },

  // ─────────────────────────────────────────
  // COMMITTED
  // ─────────────────────────────────────────

  {
    id: "tsk_011",
    title: "Migrate production database",
    status: "COMMITTED",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "HIGH",
    dueDate: "Jun 8",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_012",
    title: "Finalize pricing redesign",
    status: "COMMITTED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "MEDIUM",
    dueDate: "Jun 9",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_013",
    title: "Create Q2 growth deck",
    status: "COMMITTED",
    unit: "Marketing",
    assignee: "Sara Khan",
    priority: "HIGH",
    dueDate: "Jun 14",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_014",
    title: "Rebuild analytics filters",
    status: "COMMITTED",
    unit: "Engineering",
    assignee: "Priya Patel",
    priority: "MEDIUM",
    dueDate: "Jun 16",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_015",
    title: "Internal operations cleanup",
    status: "COMMITTED",
    unit: null,
    assignee: "Nick",
    priority: "LOW",
    dueDate: "Jun 20",
    createdBy: "Nick",
    proofSubmitted: false,
  },

  // ─────────────────────────────────────────
  // PROOF SUBMITTED
  // ─────────────────────────────────────────

  {
    id: "tsk_016",
    title: "Complete payroll redesign",
    status: "PROOF_SUBMITTED",
    unit: "Finance",
    assignee: "Sara Khan",
    priority: "HIGH",
    dueDate: "Jun 4",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_017",
    title: "Submit mobile onboarding UI",
    status: "PROOF_SUBMITTED",
    unit: "Design Team",
    assignee: "Riya Sharma",
    priority: "MEDIUM",
    dueDate: "Jun 6",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_018",
    title: "API optimization benchmark",
    status: "PROOF_SUBMITTED",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "HIGH",
    dueDate: "Jun 5",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_019",
    title: "Sales proposal assets",
    status: "PROOF_SUBMITTED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "Jun 9",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_020",
    title: "Finalize founder notes",
    status: "PROOF_SUBMITTED",
    unit: null,
    assignee: "Nick",
    priority: "MEDIUM",
    dueDate: "Jun 8",
    createdBy: "Nick",
    proofSubmitted: true,
  },

  // ─────────────────────────────────────────
  // BLOCKED
  // ─────────────────────────────────────────

  {
    id: "tsk_021",
    title: "Resolve OAuth login failures",
    status: "BLOCKED",
    unit: "Engineering",
    assignee: "Priya Patel",
    priority: "HIGH",
    dueDate: "Jun 3",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_022",
    title: "Vendor integration approval",
    status: "BLOCKED",
    unit: "Operations",
    assignee: "Sara Khan",
    priority: "MEDIUM",
    dueDate: "Jun 11",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_023",
    title: "Legal contract revision",
    status: "BLOCKED",
    unit: null,
    assignee: "Nick",
    priority: "HIGH",
    dueDate: "Jun 7",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_024",
    title: "Dashboard export system",
    status: "BLOCKED",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "MEDIUM",
    dueDate: "Jun 10",
    createdBy: "Nick",
    proofSubmitted: false,
  },
  {
    id: "tsk_025",
    title: "CRM migration cleanup",
    status: "BLOCKED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "Jun 13",
    createdBy: "Nick",
    proofSubmitted: false,
  },

  // ─────────────────────────────────────────
  // VERIFIED
  // ─────────────────────────────────────────

  {
    id: "tsk_026",
    title: "Landing page redesign",
    status: "VERIFIED",
    unit: "Design Team",
    assignee: "Riya Sharma",
    priority: "MEDIUM",
    dueDate: "Jun 2",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_027",
    title: "Database indexing optimization",
    status: "VERIFIED",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "HIGH",
    dueDate: "Jun 1",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_028",
    title: "New payroll export flow",
    status: "VERIFIED",
    unit: "Finance",
    assignee: "Sara Khan",
    priority: "LOW",
    dueDate: "Jun 2",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_029",
    title: "Marketing analytics charts",
    status: "VERIFIED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "Jun 3",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_030",
    title: "Production log cleanup",
    status: "VERIFIED",
    unit: null,
    assignee: "Nick",
    priority: "LOW",
    dueDate: "Jun 1",
    createdBy: "Nick",
    proofSubmitted: true,
  },

  // ─────────────────────────────────────────
  // REJECTED
  // ─────────────────────────────────────────

  {
    id: "tsk_031",
    title: "Inventory audit screenshots",
    status: "REJECTED",
    unit: "Operations",
    assignee: "Sara Khan",
    priority: "MEDIUM",
    dueDate: "Jun 4",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_032",
    title: "Refactor analytics widgets",
    status: "REJECTED",
    unit: "Engineering",
    assignee: "Priya Patel",
    priority: "HIGH",
    dueDate: "Jun 6",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_033",
    title: "Campaign approval assets",
    status: "REJECTED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "Jun 8",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_034",
    title: "Internal security checklist",
    status: "REJECTED",
    unit: null,
    assignee: "Nick",
    priority: "MEDIUM",
    dueDate: "Jun 5",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_035",
    title: "Client onboarding review",
    status: "REJECTED",
    unit: "Design Team",
    assignee: "Riya Sharma",
    priority: "HIGH",
    dueDate: "Jun 7",
    createdBy: "Nick",
    proofSubmitted: true,
  },

  // ─────────────────────────────────────────
  // CLOSED
  // ─────────────────────────────────────────

  {
    id: "tsk_036",
    title: "Finalize investor reports",
    status: "CLOSED",
    unit: "Finance",
    assignee: "Sara Khan",
    priority: "HIGH",
    dueDate: "May 28",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_037",
    title: "Launch homepage redesign",
    status: "CLOSED",
    unit: "Design Team",
    assignee: "Riya Sharma",
    priority: "MEDIUM",
    dueDate: "May 26",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_038",
    title: "Production deployment v2",
    status: "CLOSED",
    unit: "Engineering",
    assignee: "Ahmed Khan",
    priority: "HIGH",
    dueDate: "May 24",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_039",
    title: "Marketing launch campaign",
    status: "CLOSED",
    unit: "Marketing",
    assignee: "James Park",
    priority: "LOW",
    dueDate: "May 25",
    createdBy: "Nick",
    proofSubmitted: true,
  },
  {
    id: "tsk_040",
    title: "Board meeting preparation",
    status: "CLOSED",
    unit: null,
    assignee: "Nick",
    priority: "MEDIUM",
    dueDate: "May 23",
    createdBy: "Nick",
    proofSubmitted: true,
  },
];
