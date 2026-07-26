// lib/formatters/task.ts

import { TaskStatus } from "../../model/task.model";

/**
 * Returns the primary action button label
 * based on the current task status.
 *
 * Examples:
 * QUEUED -> Commit
 * COMMITTED -> Start Work
 * IN_FOCUS -> Continue Working
 * PAUSED -> Resume Work
 * VERIFIED -> View Task
 */

export function getActionLabel(status: TaskStatus): string {
  switch (status) {
    case "QUEUED":
      return "Commit";

    case "COMMITTED":
      return "Start Work";

    case "IN_FOCUS":
      return "Continue Working";

    case "PAUSED":
      return "Resume Work";

    case "PROOF_SUBMITTED":
      return "Review Proof";

    case "VERIFIED":
      return "View Task";

    case "REJECTED":
      return "Resubmit Proof";

    case "BLOCKED":
      return "Resolve Blocker";

    case "CLOSED":
      return "View Summary";

    default:
      return "Open Task";
  }
}
