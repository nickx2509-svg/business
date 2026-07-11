// lib/dummyFocusTask.ts
//
// Single source of dummy data. When the backend is ready, this file gets
// deleted and useCurrentFocusTask.ts calls your API instead — nothing
// downstream (components) needs to change since they only depend on the
// FocusTask shape, not on where it comes from.

import { FocusTask } from "../../types/focus";

export function getDummyFocusTask(): FocusTask {
  const now = Date.now();

  return {
    id: "task_1029",
    title: "Build a basic e-commerce shopping cart.",
    project: "Workforce OS",
    priority: "HIGH",
    status: "IN_FOCUS",
    startedAt: new Date(now - 42 * 60 * 1000).toISOString(),
    deadline: new Date(now + 95 * 60 * 1000).toISOString(),
    proofSubmitted: false,
  };
}
