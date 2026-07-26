// types/actionCenter.ts

export type UserRole = "EMPLOYEE" | "MANAGER" | "ADMIN";

export type ActionPriority = "OVERDUE" | "TODAY" | "HIGH" | "MEDIUM" | "LOW";

export type ActionCategory =
  | "TASK_COMMIT"
  | "TASK_START"
  | "TASK_REVIEW"
  | "PROOF_REVIEW"
  | "APPROVAL"
  | "ORG_ISSUE";

export type ActionTab = "priority" | "reviews" | "organization";

export interface ActionItem {
  /**
   * Unique Action Center row id.
   * (Can be the same as taskId if you want.)
   */
  id: string;

  /**
   * Real task id used by APIs like
   * /api/tasks/:taskId/start-focus
   * /api/tasks/:taskId/commit
   */
  taskId?: string;

  category: ActionCategory;

  priority: ActionPriority;

  /**
   * Main row title
   */
  title: string;

  /**
   * Second line
   */
  subtitle: string;

  /**
   * Optional third line
   */
  meta?: string;

  /**
   * Project name
   */
  project?: string;

  /**
   * Button text
   */
  actionLabel: string;

  /**
   * Button style
   */
  actionVariant: "primary" | "secondary" | "danger" | "ghost";

  /**
   * Which tab to display in
   */
  tab: ActionTab;

  /**
   * Status-only row
   */
  readOnly?: boolean;

  /**
   * Optional values for future use
   */
  dueDate?: string;

  assignedUserId?: string;

  assignedUserName?: string;

  createdAt?: string;

  updatedAt?: string;
}

/**
 * ActionPriority (OVERDUE/TODAY/HIGH/MEDIUM/LOW) and WorkModalPriority
 * (LOW/MEDIUM/HIGH/CRITICAL) are two different scales used in two different
 * places. This maps one onto the other so WorkModal always gets a valid
 * value instead of a type error / an undefined badge.
 *
 *   OVERDUE -> CRITICAL   (nothing is more urgent than an overdue item)
 *   TODAY   -> HIGH
 *   HIGH    -> HIGH
 *   MEDIUM  -> MEDIUM
 *   LOW     -> LOW
 */
export function toWorkModalPriority(
  priority?: ActionPriority,
): "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | undefined {
  if (!priority) return undefined;
  switch (priority) {
    case "OVERDUE":
      return "CRITICAL";
    case "TODAY":
      return "HIGH";
    case "HIGH":
      return "HIGH";
    case "MEDIUM":
      return "MEDIUM";
    case "LOW":
      return "LOW";
  }
}
