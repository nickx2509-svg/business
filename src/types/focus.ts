// types/focus.ts

export type FocusPriority = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type FocusStatus = "IN_FOCUS" | "PAUSED" | "PROOF_SUBMITTED";

export interface FocusTask {
  id: string;
  title: string;
  project?: string;
  priority: FocusPriority;
  status: FocusStatus;
  /** ISO string — when the current focus session began */
  startedAt: string;
  /** ISO string — soft deadline for the task */
  deadline: string;
  proofSubmitted?: boolean;
  focusSessionStartedAt?: string | null;
  focusAccumulatedSeconds?: number;
}

export interface UseCurrentFocusTaskResult {
  task: FocusTask | null;
  loading: boolean;
  hasFocusedTask: boolean;
  pauseFocus: () => void;
  resumeFocus: () => void;
  submitProof: () => void;
  /**
   * Re-fetches /api/focus/current and broadcasts the result to every
   * component using this hook (ActionCenter, FloatingFocusWidget, etc).
   * Call this after startTask/stopTask succeed so the floating widget
   * updates without needing a page refresh.
   */
  refetch: () => Promise<void>;
}
