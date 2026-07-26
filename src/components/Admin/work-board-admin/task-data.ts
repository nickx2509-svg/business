export type WorkBoardStatus =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PAUSED"
  | "PROOF_SUBMITTED"
  | "BLOCKED"
  | "VERIFIED"
  | "REJECTED"
  | "CLOSED";

export type WorkBoardPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface WorkBoardTask {
  id: string;

  title: string;
  description: string;

  // Optional now — a task can exist without being linked to a project,
  // team, or department (e.g. an ad-hoc request). TaskRow shows an
  // explicit "No project / No team / No department" state rather than
  // silently rendering "undefined".
  projectName?: string;
  teamName?: string;
  departmentName?: string;

  assignedBy: string;
  assignedTo: string;

  priority: WorkBoardPriority;
  status: WorkBoardStatus;

  dueLabel: string;
  expectedTime: string;
  progress: number;

  focusDuration?: string;
  startedAgo?: string;
  committedAgo?: string;
  submittedAgo?: string;
  verifiedAgo?: string;

  // proof metadata — only meaningful once work has actually been
  // submitted; drives the paperclip chip + "View Proof" affordance
  proofType?: "Image" | "Screenshot" | "PDF" | "Text Note";

  lastActivity: string;
  actionLabel: string;
}

// NOTE: pure dummy/demo data, grouped so every accordion in the board has
// at least one card to show (an empty array means TaskGroup renders
// nothing for that status at all).
export const workBoardTasks: WorkBoardTask[] = [
  {
    id: "TASK-001",
    title: "Build Employee Dashboard",
    description:
      "Implement employee dashboard with KPI cards and today's activity feed.",
    projectName: "Argus Workforce OS",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Meet Jain",
    priority: "HIGH",
    status: "COMMITTED",
    dueLabel: "Today",
    expectedTime: "3h",
    progress: 10,
    committedAgo: "25 min ago",
    lastActivity: "Committed 25 min ago",
    actionLabel: "Start Work",
  },
  {
    id: "TASK-002",
    title: "Employee Attendance API",
    description: "Create attendance endpoint with pagination and filtering.",
    projectName: "HR Core",
    teamName: "Backend Engineering",
    departmentName: "Engineering",
    assignedBy: "Priya Patel",
    assignedTo: "Meet Jain",
    priority: "MEDIUM",
    status: "COMMITTED",
    dueLabel: "Tomorrow",
    expectedTime: "2h",
    progress: 0,
    committedAgo: "1 hour ago",
    lastActivity: "Waiting to start",
    actionLabel: "Start Work",
  },
  {
    id: "TASK-003",
    title: "Authentication Middleware",
    description: "Implement JWT middleware for protected routes.",
    projectName: "Argus Workforce OS",
    teamName: "Backend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Meet Jain",
    priority: "URGENT",
    status: "IN_FOCUS",
    dueLabel: "Today",
    expectedTime: "4h",
    progress: 52,
    focusDuration: "01:28:42",
    startedAgo: "Started 1h ago",
    lastActivity: "Editing auth.ts",
    actionLabel: "Pause Work",
  },
  {
    id: "TASK-004",
    title: "Design Landing Page",
    description: "Finalize hero section and responsive layout.",
    projectName: "Marketing Website",
    teamName: "UI Design",
    departmentName: "Design",
    assignedBy: "Aarav Kapoor",
    assignedTo: "Emily Brown",
    priority: "HIGH",
    status: "IN_FOCUS",
    dueLabel: "Friday",
    expectedTime: "2h",
    progress: 80,
    focusDuration: "00:42:15",
    startedAgo: "Started 42 min ago",
    lastActivity: "Updated hero section",
    actionLabel: "Pause Work",
  },
  {
    id: "TASK-005",
    title: "Fix Manager Team API",
    description: "Resolve duplicate member issue and optimize aggregation.",
    projectName: "Argus Workforce OS",
    teamName: "Backend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Meet Jain",
    priority: "HIGH",
    status: "PROOF_SUBMITTED",
    dueLabel: "Submitted today",
    expectedTime: "3h",
    progress: 100,
    submittedAgo: "15 min ago",
    proofType: "Screenshot",
    lastActivity: "Waiting for manager review",
    actionLabel: "View Proof",
  },
  {
    id: "TASK-006",
    title: "Notification Center",
    description: "Implement grouped notifications and unread count.",
    projectName: "Argus Workforce OS",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Ryan Cooper",
    priority: "MEDIUM",
    status: "PROOF_SUBMITTED",
    dueLabel: "Submitted yesterday",
    expectedTime: "2h",
    progress: 100,
    submittedAgo: "Yesterday",
    proofType: "PDF",
    lastActivity: "Manager reviewing",
    actionLabel: "View Proof",
  },
  {
    id: "TASK-007",
    title: "Employee Search",
    description: "Implement fuzzy search and department filters.",
    projectName: "People Module",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Meet Jain",
    priority: "HIGH",
    status: "VERIFIED",
    dueLabel: "Completed",
    expectedTime: "2h",
    progress: 100,
    verifiedAgo: "Today",
    proofType: "Screenshot",
    lastActivity: "Approved by Rahul Shah",
    actionLabel: "View Details",
  },
  {
    id: "TASK-008",
    title: "Company Settings Page",
    description: "Create organization settings page with permissions.",
    projectName: "Admin Console",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "David Wilson",
    priority: "MEDIUM",
    status: "VERIFIED",
    dueLabel: "Completed",
    expectedTime: "4h",
    progress: 100,
    verifiedAgo: "3 days ago",
    proofType: "Image",
    lastActivity: "Quality 5/5",
    actionLabel: "View Details",
  },
  {
    id: "TASK-014",
    title: "Dark Mode Toggle",
    description: "Add system-wide dark mode toggle and persistence.",
    projectName: "Argus Workforce OS",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Karan Mehta",
    priority: "LOW",
    status: "QUEUED",
    dueLabel: "Next sprint",
    expectedTime: "3h",
    progress: 0,
    lastActivity: "Assigned, not yet accepted",
    actionLabel: "Accept Task",
  },
  {
    id: "TASK-009",
    title: "Payment Gateway Integration",
    description: "Integrate Stripe checkout and webhook handling.",
    projectName: "Argus Billing",
    teamName: "Backend Engineering",
    departmentName: "Engineering",
    assignedBy: "Priya Patel",
    assignedTo: "Meet Jain",
    priority: "HIGH",
    status: "PAUSED",
    dueLabel: "Tomorrow",
    expectedTime: "5h",
    progress: 38,
    focusDuration: "00:55:10",
    lastActivity: "Paused 20 min ago",
    actionLabel: "Resume Work",
  },
  {
    id: "TASK-010",
    title: "Onboarding Email Sequence",
    description: "Build the five-part onboarding email flow.",
    projectName: "Marketing Website",
    teamName: "Growth",
    departmentName: "Marketing",
    assignedBy: "Aarav Kapoor",
    assignedTo: "Sana Iyer",
    priority: "LOW",
    status: "PAUSED",
    dueLabel: "Next week",
    expectedTime: "2h",
    progress: 15,
    focusDuration: "00:18:40",
    lastActivity: "Paused 2 hours ago",
    actionLabel: "Resume Work",
  },
  {
    id: "TASK-011",
    title: "Vendor API Rate Limit Fix",
    description: "Waiting on vendor to raise API rate limits.",
    projectName: "HR Core",
    teamName: "Backend Engineering",
    departmentName: "Engineering",
    assignedBy: "Priya Patel",
    assignedTo: "Karan Mehta",
    priority: "URGENT",
    status: "BLOCKED",
    dueLabel: "Overdue",
    expectedTime: "3h",
    progress: 60,
    lastActivity: "Blocked — waiting on vendor support",
    actionLabel: "View Details",
  },
  {
    id: "TASK-012",
    title: "Invoice PDF Template",
    description: "Redesign invoice PDF layout for new branding.",
    projectName: "Admin Console",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Meet Jain",
    priority: "MEDIUM",
    status: "REJECTED",
    dueLabel: "Needs revision",
    expectedTime: "2h",
    progress: 100,
    proofType: "PDF",
    lastActivity: "Changes requested by Rahul Shah",
    actionLabel: "View Feedback",
  },
  {
    id: "TASK-013",
    title: "Legacy Report Export",
    description: "Removed the old CSV export in favor of the new one.",
    projectName: "Admin Console",
    teamName: "Frontend Engineering",
    departmentName: "Engineering",
    assignedBy: "Rahul Shah",
    assignedTo: "Sana Iyer",
    priority: "LOW",
    status: "CLOSED",
    dueLabel: "Archived",
    expectedTime: "1h",
    progress: 100,
    lastActivity: "Archived 3 weeks ago",
    actionLabel: "View Details",
  },

  // ── Unassigned example: no project, no team, no department. This is
  // what proves the "No Project / No Team / No Department" fallback in
  // TaskRow actually works, instead of only being handled in theory.
  {
    id: "TASK-015",
    title: "General Office Supply Request",
    description: "One-off request logged directly by an employee.",
    assignedBy: "System",
    assignedTo: "Sana Iyer",
    priority: "LOW",
    status: "QUEUED",
    dueLabel: "No deadline",
    expectedTime: "—",
    progress: 0,
    lastActivity: "Submitted directly, not linked to a project",
    actionLabel: "Accept Task",
  },
];
