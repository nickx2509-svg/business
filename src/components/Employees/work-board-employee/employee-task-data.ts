import React from "react";

// ─────────────────────────────────────────────────────────────────────────
// Employee Work Board — status/priority tokens + dummy task data in one
// file, matching the "./employee-task-data" import path used by
// TaskRowEmployee and TaskGroupEmployee.
// ─────────────────────────────────────────────────────────────────────────

export type EmployeeTaskStatus =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PROOF_SUBMITTED"
  | "VERIFIED"
  | "BLOCKED"
  | "REJECTED"
  | "CLOSED";

export type EmployeeTaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export interface EmployeeTask {
  _id: string;
  title: string;
  description?: string;
  status: EmployeeTaskStatus;
  priority: EmployeeTaskPriority;

  projectId?: { _id: string; title: string } | null;
  unit?: string;
  department?: string;

  deadline?: string; // ISO date
  expectedMinutes?: number;
  actualMinutes?: number;

  focusDuration?: string;
  progress?: number;

  proofType?: "Image" | "Screenshot" | "PDF" | "Text Note";
  aiRiskFlag?: boolean;
}

export const STATUS_LABELS: Record<string, string> = {
  QUEUED: "Assigned To Me",
  COMMITTED: "Accepted",
  IN_FOCUS: "In Focus",
  PROOF_SUBMITTED: "Awaiting Review",
  VERIFIED: "Approved",
  BLOCKED: "Blocked",
  REJECTED: "Needs Changes",
  CLOSED: "Closed",
};

// IN_FOCUS switched from amber (#E8A030) to blue (#6DB2F8) — everything
// else in the palette is unchanged.
export const STATUS_COLORS: Record<string, string> = {
  QUEUED: "#8A8780",
  COMMITTED: "#D4A85A",
  IN_FOCUS: "#6DB2F8",
  PROOF_SUBMITTED: "#E8884A",
  VERIFIED: "#52C48A",
  BLOCKED: "#E86060",
  REJECTED: "#C24F49",
  CLOSED: "#5F5B55",
};

export const PRIORITY_LABELS: Record<EmployeeTaskPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const PRIORITY_COLORS: Record<EmployeeTaskPriority, string> = {
  LOW: "#52C48A",
  MEDIUM: "#E8A030",
  HIGH: "#E86060",
  URGENT: "#C24F49",
};

export function getPriorityStyle(priority: string) {
  const key = (priority as EmployeeTaskPriority) ?? "MEDIUM";
  return {
    color: PRIORITY_COLORS[key] ?? PRIORITY_COLORS.MEDIUM,
    label: PRIORITY_LABELS[key] ?? priority,
  };
}

export function getDepartmentColor(name?: string): string {
  if (!name) return "#8A8780";
  const n = name.toLowerCase();
  if (n.includes("engineering")) return "#6DB2F8";
  if (n.includes("design")) return "#B99AE0";
  if (n.includes("marketing")) return "#E8A030";
  if (n.includes("sales")) return "#52C48A";
  if (n.includes("finance")) return "#E8884A";
  if (n.includes("hr")) return "#E86060";
  if (n.includes("operations")) return "#7FBFAE";
  if (n.includes("legal")) return "#B89B72";
  return "#8A8780";
}

// NOTE: pure dummy data standing in for GET /api/employee/tasks.
export const employeeTasks: EmployeeTask[] = [
  {
    _id: "1",
    title: "Build Authentication UI",
    description:
      "Login, signup, and password reset screens with form validation.",
    status: "IN_FOCUS",
    priority: "HIGH",
    projectId: { _id: "p1", title: "Argus Workforce OS" },
    unit: "Frontend Engineering",
    department: "Engineering",
    deadline: "2026-07-28",
    expectedMinutes: 240,
    actualMinutes: 165,
    focusDuration: "01:42:10",
    progress: 68,
    aiRiskFlag: false,
  },
  {
    _id: "2",
    title: "Create Onboarding Flow",
    description: "Five-step onboarding wizard with progress indicator.",
    status: "COMMITTED",
    priority: "MEDIUM",
    projectId: { _id: "p2", title: "Marketing Website" },
    unit: "UI Design",
    department: "Design",
    deadline: "2026-07-26",
    expectedMinutes: 180,
    actualMinutes: 0,
    progress: 0,
    aiRiskFlag: true,
  },
  {
    _id: "3",
    title: "Fix Dashboard Responsiveness",
    description: "Layout breaks below 768px on the analytics dashboard.",
    status: "QUEUED",
    priority: "LOW",
    projectId: { _id: "p1", title: "Argus Workforce OS" },
    unit: "Frontend Engineering",
    department: "Engineering",
    deadline: "2026-08-02",
    expectedMinutes: 120,
    actualMinutes: 0,
    progress: 0,
    aiRiskFlag: false,
  },
  {
    _id: "4",
    title: "Prepare Sales Proposal",
    description: "Proposal deck and pricing sheet for the Meridian account.",
    status: "PROOF_SUBMITTED",
    priority: "HIGH",
    projectId: { _id: "p3", title: "Enterprise Sales" },
    unit: "Sales Team",
    department: "Sales",
    deadline: "2026-07-24",
    expectedMinutes: 300,
    actualMinutes: 310,
    progress: 100,
    proofType: "PDF",
    aiRiskFlag: false,
  },
  {
    _id: "5",
    title: "Marketing Campaign Review",
    description: "Reviewed Q3 campaign assets against brand guidelines.",
    status: "VERIFIED",
    priority: "MEDIUM",
    projectId: { _id: "p4", title: "Q3 Campaign" },
    unit: "Growth",
    department: "Marketing",
    deadline: "2026-07-10",
    expectedMinutes: 150,
    actualMinutes: 140,
    progress: 100,
    proofType: "Screenshot",
    aiRiskFlag: false,
  },
  {
    _id: "6",
    title: "Submit Expense Report",
    description: "Personal task, not linked to any project.",
    status: "QUEUED",
    priority: "LOW",
    deadline: "2026-07-30",
    expectedMinutes: 20,
    actualMinutes: 0,
    progress: 0,
  },
];
