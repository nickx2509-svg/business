// lib/dummy/dummyFocusTask.ts
//
// One dummy task per role so you can test all three panel states.
// When the real API is ready, delete this file and update the hook
// URL — nothing in the components changes.

import { FocusTask, UserRole } from "../../types/focus";

const now = Date.now();

// QUEUED  → panel shows "Commit Task" button
// COMMITTED → panel shows "Start Focus" button
// IN_FOCUS  → panel shows timer + pause (future)
// We start everyone at COMMITTED so both action tabs are visible.

const dummyTasks: Record<UserRole, FocusTask> = {
  EMPLOYEE: {
    id: "task_emp_001",
    title: "Build authentication module for Workforce OS",
    project: "Workforce OS",
    priority: "HIGH",
    status: "COMMITTED",
    assignedTo: undefined,
    startedAt: null,
    deadline: new Date(now + 110 * 60 * 1000).toISOString(),
    proofSubmitted: false,
  },
  MANAGER: {
    id: "task_mgr_001",
    title: "Review sprint 18 deliverables and approve team proofs",
    project: "Workforce OS",
    priority: "HIGH",
    status: "QUEUED",
    assignedTo: "Frontend Team",
    startedAt: null,
    deadline: new Date(now + 60 * 60 * 1000).toISOString(),
    proofSubmitted: false,
  },
  ADMIN: {
    id: "task_adm_001",
    title: "Finalise Q3 company performance report and analytics",
    project: "Analytics Platform",
    priority: "CRITICAL",
    status: "QUEUED",
    assignedTo: "Sarah Johnson",
    startedAt: null,
    deadline: new Date(now + 30 * 60 * 1000).toISOString(),
    proofSubmitted: false,
  },
};

export function getDummyFocusTask(role: UserRole): FocusTask {
  return dummyTasks[role] ?? dummyTasks.EMPLOYEE;
}
