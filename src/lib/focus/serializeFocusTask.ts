// lib/focus/serializeFocusTask.ts

import type { TaskI } from "../../model/task.model";

/**
 * Shapes a Task document into the flat object the frontend's FocusTask
 * type expects. Used by /api/focus/current, start-focus, and stop-focus
 * so all three always return the exact same shape.
 */
export function serializeFocusTask(task: any) {
  return {
    id: task._id.toString(),
    title: task.title,
    project: task.projectId
      ? ((task.projectId as any).title ?? "Untitled project")
      : "Personal Task",
    priority: task.priority,
    status: task.status,
    startedAt: task.startedAt ? new Date(task.startedAt).toISOString() : null,
    deadline: task.deadline ? new Date(task.deadline).toISOString() : null,

    // Drives the pause-aware timer on the frontend:
    // - focusSessionStartedAt is null while paused, set to "now" while running
    // - focusAccumulatedSeconds is the frozen total from all previous sessions
    focusSessionStartedAt: task.focusSessionStartedAt
      ? new Date(task.focusSessionStartedAt).toISOString()
      : null,
    focusAccumulatedSeconds: task.focusAccumulatedSeconds ?? 0,

    proofSubmitted: task.status === "PROOF_SUBMITTED",
  };
}
