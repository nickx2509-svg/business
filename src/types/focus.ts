// types/focus.ts

export type FocusPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type FocusStatus = "IN_FOCUS" | "PAUSED" | "PROOF_SUBMITTED";

export interface FocusTask {
  id: string;
  title: string;
  project: string;
  priority: FocusPriority;
  status: FocusStatus;
  startedAt: string; // ISO string
  deadline: string; // ISO string
  proofSubmitted: boolean;
}

export interface UseCurrentFocusTaskResult {
  task: FocusTask | null;
  loading: boolean;
  hasFocusedTask: boolean;
  pauseFocus: () => void;
  resumeFocus: () => void;
  submitProof: () => void;
}

export type DeadlineTier =
  | "far"
  | "approaching"
  | "close"
  | "critical"
  | "overdue";

export interface DeadlineState {
  tier: DeadlineTier;
  percent: number;
  label: string;
  color: string;
}
