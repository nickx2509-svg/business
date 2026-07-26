// lib/dummy/dummyActionCenter.ts
//
// One source of dummy data for all roles + tabs.
// Delete this file and replace useActionCenter's load block when the API is ready.

import { ActionItem, UserRole } from "../../types/actionCenter";

// ── EMPLOYEE items (only "priority" tab) ─────────────────────────────────────
const employeeItems: ActionItem[] = [
  {
    id: "e1",
    category: "TASK_COMMIT",
    priority: "OVERDUE",
    title: "Fix authentication token refresh bug",
    subtitle: "Overdue · 2 days ago",
    meta: "Workforce OS",
    actionLabel: "Commit Task",
    actionVariant: "danger",
    tab: "priority",
  },
  {
    id: "e2",
    category: "TASK_START",
    priority: "TODAY",
    title: "Build dashboard analytics widget",
    subtitle: "Due Today",
    meta: "Workforce OS",
    actionLabel: "Start Focus",
    actionVariant: "primary",
    tab: "priority",
  },
  {
    id: "e3",
    category: "TASK_COMMIT",
    priority: "HIGH",
    title: "Write API documentation for task endpoints",
    subtitle: "Due Tomorrow · High Priority",
    meta: "Workforce OS",
    actionLabel: "Commit Task",
    actionVariant: "secondary",
    tab: "priority",
  },
  {
    id: "e4",
    category: "TASK_REVIEW",
    priority: "MEDIUM",
    title: "Review pull request for employee module",
    subtitle: "Assigned 3 hours ago",
    meta: "Employee Mobile App",
    actionLabel: "Commit Task",
    actionVariant: "secondary",
    tab: "priority",
  },
  {
    id: "e5",
    category: "TASK_REVIEW",
    priority: "LOW",
    title: "Update onboarding flow copy and illustrations",
    subtitle: "Waiting for Review",
    meta: "Design System",
    actionLabel: "View Status",
    actionVariant: "ghost",
    readOnly: true,
    tab: "priority",
  },
];

// ── MANAGER items (priority + reviews tabs) ───────────────────────────────────
const managerPriorityItems: ActionItem[] = [
  {
    id: "mp1",
    category: "TASK_START",
    priority: "TODAY",
    title: "Finalise sprint 18 planning document",
    subtitle: "Due Today · Your Task",
    meta: "Workforce OS",
    actionLabel: "Start Focus",
    actionVariant: "primary",
    tab: "priority",
  },
  {
    id: "mp2",
    category: "TASK_COMMIT",
    priority: "HIGH",
    title: "Conduct performance review for Frontend Team",
    subtitle: "Due in 2 days · High Priority",
    meta: "Workforce OS",
    actionLabel: "Commit Task",
    actionVariant: "secondary",
    tab: "priority",
  },
  {
    id: "mp3",
    category: "TASK_COMMIT",
    priority: "MEDIUM",
    title: "Update team capacity dashboard",
    subtitle: "Assigned Yesterday",
    meta: "Analytics Platform",
    actionLabel: "Commit Task",
    actionVariant: "secondary",
    tab: "priority",
  },
];

const managerReviewItems: ActionItem[] = [
  {
    id: "mr1",
    category: "PROOF_REVIEW",
    priority: "OVERDUE",
    title: "Sarah Johnson submitted proof",
    subtitle: "Build authentication module · 2 hours ago",
    meta: "Workforce OS · Overdue",
    actionLabel: "Review",
    actionVariant: "danger",
    tab: "reviews",
  },
  {
    id: "mr2",
    category: "PROOF_REVIEW",
    priority: "TODAY",
    title: "Ahmed Khan submitted proof",
    subtitle: "API documentation · 45 minutes ago",
    meta: "Workforce OS",
    actionLabel: "Review",
    actionVariant: "primary",
    tab: "reviews",
  },
  {
    id: "mr3",
    category: "APPROVAL",
    priority: "HIGH",
    title: "Priya Patel · Leave Request",
    subtitle: "3 days · 15 Jun – 18 Jun",
    meta: "Requested 1 day ago",
    actionLabel: "Approve",
    actionVariant: "secondary",
    tab: "reviews",
  },
  {
    id: "mr4",
    category: "PROOF_REVIEW",
    priority: "MEDIUM",
    title: "James Park submitted proof",
    subtitle: "Frontend component library · 3 hours ago",
    meta: "Design System",
    actionLabel: "Review",
    actionVariant: "secondary",
    tab: "reviews",
  },
  {
    id: "mr5",
    category: "APPROVAL",
    priority: "LOW",
    title: "Sara Khan · Work From Home",
    subtitle: "Tomorrow only",
    meta: "Requested 30 minutes ago",
    actionLabel: "Approve",
    actionVariant: "ghost",
    tab: "reviews",
  },
];

// ── ADMIN items (priority + reviews + organization tabs) ──────────────────────
const adminPriorityItems: ActionItem[] = [
  {
    id: "ap1",
    category: "TASK_START",
    priority: "TODAY",
    title: "Finalise Q3 company performance report",
    subtitle: "Due Today · Your Task",
    meta: "Analytics Platform",
    actionLabel: "Start Focus",
    actionVariant: "primary",
    tab: "priority",
  },
  {
    id: "ap2",
    category: "TASK_COMMIT",
    priority: "HIGH",
    title: "Review enterprise security audit findings",
    subtitle: "Due Tomorrow · Critical",
    meta: "Compliance",
    actionLabel: "Commit Task",
    actionVariant: "secondary",
    tab: "priority",
  },
];

const adminReviewItems: ActionItem[] = [
  {
    id: "ar1",
    category: "APPROVAL",
    priority: "OVERDUE",
    title: "Project budget approval · Workforce OS",
    subtitle: "Requested 3 days ago · $48,000",
    meta: "Emma Wilson · Engineering Manager",
    actionLabel: "Approve",
    actionVariant: "danger",
    tab: "reviews",
  },
  {
    id: "ar2",
    category: "PROOF_REVIEW",
    priority: "TODAY",
    title: "Riya Sharma submitted proof",
    subtitle: "Build manager dashboard · 1 hour ago",
    meta: "Workforce OS",
    actionLabel: "Review",
    actionVariant: "primary",
    tab: "reviews",
  },
  {
    id: "ar3",
    category: "APPROVAL",
    priority: "HIGH",
    title: "New manager promotion · Ahmed Khan",
    subtitle: "Requested by Emma Wilson · 6 hours ago",
    meta: "Engineering Department",
    actionLabel: "Approve",
    actionVariant: "secondary",
    tab: "reviews",
  },
  {
    id: "ar4",
    category: "APPROVAL",
    priority: "MEDIUM",
    title: "Department restructure request",
    subtitle: "Design → Product Design",
    meta: "Alex Turner · Design Manager",
    actionLabel: "Review",
    actionVariant: "secondary",
    tab: "reviews",
  },
];

const adminOrgItems: ActionItem[] = [
  {
    id: "ao1",
    category: "ORG_ISSUE",
    priority: "HIGH",
    title: "5 employees have no team assigned",
    subtitle: "Unassigned since joining",
    meta: "Engineering · Design",
    actionLabel: "Assign",
    actionVariant: "primary",
    tab: "organization",
  },
  {
    id: "ao2",
    category: "ORG_ISSUE",
    priority: "HIGH",
    title: "3 employees have no reporting manager",
    subtitle: "Cannot receive task assignments",
    meta: "Operations · Marketing",
    actionLabel: "Assign",
    actionVariant: "primary",
    tab: "organization",
  },
  {
    id: "ao3",
    category: "ORG_ISSUE",
    priority: "MEDIUM",
    title: "2 projects have no owner",
    subtitle: "AI Dashboard · Billing Revamp",
    meta: "Tasks cannot be verified",
    actionLabel: "Assign Owner",
    actionVariant: "secondary",
    tab: "organization",
  },
  {
    id: "ao4",
    category: "ORG_ISSUE",
    priority: "MEDIUM",
    title: "8 pending invitations not accepted",
    subtitle: "Sent 5+ days ago",
    meta: "Oldest: 12 days ago",
    actionLabel: "Resend",
    actionVariant: "secondary",
    tab: "organization",
  },
  {
    id: "ao5",
    category: "ORG_ISSUE",
    priority: "LOW",
    title: "HR Department has no department head",
    subtitle: "Unassigned for 30 days",
    meta: "12 members affected",
    actionLabel: "Assign Head",
    actionVariant: "ghost",
    tab: "organization",
  },
  {
    id: "ao6",
    category: "ORG_ISSUE",
    priority: "LOW",
    title: "Company profile is 60% complete",
    subtitle: "Missing logo and address",
    meta: "Affects client-facing pages",
    actionLabel: "Complete Setup",
    actionVariant: "ghost",
    tab: "organization",
  },
];

// ── Public accessor ───────────────────────────────────────────────────────────
export function getDummyActionItems(role: UserRole): ActionItem[] {
  switch (role) {
    case "EMPLOYEE":
      return [...employeeItems];
    case "MANAGER":
      return [...managerPriorityItems, ...managerReviewItems];
    case "ADMIN":
      return [...adminPriorityItems, ...adminReviewItems, ...adminOrgItems];
  }
}
