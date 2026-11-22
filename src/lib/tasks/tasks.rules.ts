export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Status = "QUEUED" | "COMMITTED" | "IN_FOCUS" | "PROOF_REQUIRED" | "AWAITING_VERIFICATION" | "VERIFIED" | "REJECTED" | "CLOSED";
export const DONE: Status[] = ["VERIFIED", "CLOSED"];

export type TaskLite = { status: Status; assigneeId: unknown; createdById: unknown; proofRequired: boolean };
type Who = { userId: string; role: Role };

export type Action = { id: string; label: string; to: Status; tone: "primary" | "default" | "danger"; needsNote?: boolean };

const sid = (v: unknown) => String(v);

export function perms(me: Who, t: TaskLite) {
  const staff = me.role !== "EMPLOYEE";
  const isAssignee = sid(t.assigneeId) === me.userId;
  const isCreator = sid(t.createdById) === me.userId;
  const open = !DONE.includes(t.status);
  const early = t.status === "QUEUED" || t.status === "COMMITTED";
  return {
    edit: open && (staff || (isCreator && early)),
    reassign: staff && early,
    addMaterial: open && (staff || isCreator),
    addProof: isAssignee && (t.status === "IN_FOCUS" || t.status === "PROOF_REQUIRED"),
    comment: true,
  };
}

export function actionsFor(me: Who, t: TaskLite): Action[] {
  const staff = me.role !== "EMPLOYEE";
  const mine = sid(t.assigneeId) === me.userId;
  const self = sid(t.createdById) === sid(t.assigneeId); // assigned by yourself: no verification
  const after: Status = self ? "CLOSED" : "AWAITING_VERIFICATION";

  switch (t.status) {
    case "QUEUED":
      return mine ? [{ id: "commit", label: "Commit to this task", to: "COMMITTED", tone: "primary" }] : [];
    case "COMMITTED":
      return mine ? [
        { id: "focus", label: "Start focus", to: "IN_FOCUS", tone: "primary" },
        { id: "unqueue", label: "Move back to queue", to: "QUEUED", tone: "default" },
      ] : [];
    case "IN_FOCUS":
      if (!mine) return [];
      return [
        t.proofRequired
          ? { id: "finish", label: "Finish and add proof", to: "PROOF_REQUIRED", tone: "primary" }
          : { id: "complete", label: "Mark complete", to: after, tone: "primary" },
        { id: "pause", label: "Pause", to: "COMMITTED", tone: "default" },
      ];
    case "PROOF_REQUIRED":
      return mine ? [
        { id: "submit", label: "Submit proof", to: after, tone: "primary" },
        { id: "back", label: "Back to focus", to: "IN_FOCUS", tone: "default" },
      ] : [];
    case "AWAITING_VERIFICATION":
      return staff && !mine ? [
        { id: "verify", label: "Verify", to: "VERIFIED", tone: "primary" },
        { id: "reject", label: "Request changes", to: "REJECTED", tone: "danger", needsNote: true },
      ] : [];
    case "VERIFIED":
      return staff ? [{ id: "close", label: "Close task", to: "CLOSED", tone: "primary" }] : [];
    case "REJECTED":
      return mine ? [{ id: "resume", label: "Resume work", to: "IN_FOCUS", tone: "primary" }] : [];
    case "CLOSED":
      return staff ? [{ id: "reopen", label: "Reopen", to: "QUEUED", tone: "default" }] : [];
  }
}