export const TASK_STATUS_LABELS: Record<string, string> = {
  QUEUED: "Assigned",

  COMMITTED: "Accepted",

  IN_FOCUS: "In Progress",

  PROOF_SUBMITTED: "Under Review",

  VERIFIED: "Approved",

  REJECTED: "Rejected",

  BLOCKED: "Blocked",

  CLOSED: "Completed",
};

export const TASK_STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",

  QUEUED: "#8A8780",

  COMMITTED: "#D4A85A",

  PROOF_SUBMITTED: "#E8884A",

  VERIFIED: "#52C48A",

  BLOCKED: "#E8A030",

  REJECTED: "#E86060",

  CLOSED: "#5F5B55",
};

export const TASK_ACTION_LABELS = {
  COMMIT: "Accept Task",

  START: "Start Work",

  STOP: "Pause Work",

  SUBMIT_PROOF: "Submit For Review",

  VERIFY: "Approve Task",

  REJECT: "Request Changes",
};
