// ─────────────────────────────────────────────────────────────────────────
// Shared design tokens for the Admin Work Board (and any other surface that
// needs to talk about task status / priority / department in the same
// visual language). Keep this file JSX-free — icons live in the .tsx files
// that render them, this file only exports colors + copy.
// ─────────────────────────────────────────────────────────────────────────

export type TaskStatusKey =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PAUSED"
  | "PROOF_SUBMITTED"
  | "VERIFIED"
  | "REJECTED"
  | "BLOCKED"
  | "CLOSED";

// Copy is written for a global, non-slang audience — plain verbs, no
// internal jargon ("Committed" → "Accepted", "Proof Submitted" → "Under
// Review") so the same labels read naturally whether the company is in
// Austin, Dubai, Warsaw, or Manila.
export const TASK_STATUS_LABELS: Record<string, string> = {
  QUEUED: "Assigned",
  COMMITTED: "Accepted",
  IN_FOCUS: "In Progress",
  PAUSED: "Paused",
  PROOF_SUBMITTED: "Under Review",
  VERIFIED: "Approved",
  REJECTED: "Rejected",
  BLOCKED: "Blocked",
  CLOSED: "Completed",
};

// Palette inherited from AdminTeamList / ProjectRow's token system (blue /
// terracotta / green / gold / soft-red), extended with two muted tones in
// the same desaturated family so every status gets a distinct hue without
// introducing a clashing new palette.
export const TASK_STATUS_COLORS: Record<string, string> = {
  QUEUED: "#8A8780", // neutral grey — nothing has happened yet
  COMMITTED: "#D3A566", // gold — accepted, waiting to start
  IN_FOCUS: "#9EC4F2", // blue — active
  PAUSED: "#CE7253", // terracotta — temporarily stopped
  PROOF_SUBMITTED: "#B99AE0", // muted plum — awaiting someone else's call
  BLOCKED: "#C97B76", // soft red — needs attention now
  VERIFIED: "#6FA383", // green — done, done well
  REJECTED: "#A85850", // deeper brick-red — more serious than blocked
  CLOSED: "#56534D", // deep neutral — archived, no longer needs attention
};

export const TASK_ACTION_LABELS = {
  COMMIT: "Accept Task",
  START: "Start Work",
  STOP: "Pause Work",
  SUBMIT_PROOF: "Submit For Review",
  VERIFY: "Approve Task",
  REJECT: "Request Changes",
};

// ── Priority tokens ────────────────────────────────────────────────────
export type TaskPriorityKey = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export const TASK_PRIORITY_LABELS: Record<TaskPriorityKey, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

export const TASK_PRIORITY_COLORS: Record<TaskPriorityKey, string> = {
  LOW: "#6FA383",
  MEDIUM: "#D3A566",
  HIGH: "#CE7253",
  URGENT: "#C24F49",
};

// ── Department tokens ───────────────────────────────────────────────────
// Same family used on the Admin Project page (DEPT_CONFIG in ProjectRow),
// pulled out here as plain colors so the Work Board can key off the exact
// same hue per department. Icons are mapped locally inside each .tsx file
// that renders them (see getDepartmentIcon in TaskRow.tsx / TaskGroup.tsx).
export const DEPARTMENT_COLORS: Record<string, string> = {
  Engineering: "#9EC4F2",
  Design: "#B99AE0",
  Product: "#B99AE0",
  Marketing: "#D3A566",
  Sales: "#6FA383",
  Finance: "#CE7253",
  HR: "#C97B76",
  Operations: "#7FBFAE",
  Legal: "#B89B72",
};

export function getDepartmentColor(name?: string): string {
  if (!name) return "#8A8780";
  const match = Object.keys(DEPARTMENT_COLORS).find((key) =>
    name.toLowerCase().includes(key.toLowerCase()),
  );
  return match ? DEPARTMENT_COLORS[match] : "#8A8780";
}
