import {
  STATUS_META,
  type ProofFile,
  type Status,
  type Task,
  type TaskEvent,
} from "./tasksData";

export type Actor = { name: string; role: string | null | undefined };

export type Action = {
  id: string;
  label: string;
  to: Status;
  tone: "primary" | "default" | "danger";
  needsProof?: boolean; // must attach proof in the task window
  needsNote?: boolean;  // must write a reason in the task window
};

export const isSelfAssigned = (t: Task) => t.createdBy === t.assignee;
const isStaff = (a: Actor) => a.role === "ADMIN" || a.role === "MANAGER";

/* What this person may do with this task right now */
export function getActions(t: Task, a: Actor): Action[] {
  const mine = t.assignee === a.name;
  const reviewer = isStaff(a) && !mine;
  const afterWork: Status = isSelfAssigned(t) ? "CLOSED" : "AWAITING_VERIFICATION";

  switch (t.status) {
    case "QUEUED":
      return mine ? [{ id: "commit", label: "Commit to this task", to: "COMMITTED", tone: "primary" }] : [];

    case "COMMITTED":
      return mine
        ? [
            { id: "focus", label: "Start focus", to: "IN_FOCUS", tone: "primary" },
            { id: "unqueue", label: "Move back to queue", to: "QUEUED", tone: "default" },
          ]
        : [];

    case "IN_FOCUS":
      if (!mine) return [];
      return [
        t.proof
          ? { id: "finish", label: "Finish and add proof", to: "PROOF_REQUIRED", tone: "primary" }
          : { id: "complete", label: "Mark complete", to: afterWork, tone: "primary" },
        { id: "pause", label: "Pause", to: "COMMITTED", tone: "default" },
      ];

    case "PROOF_REQUIRED":
      return mine
        ? [
            { id: "submit", label: "Submit proof", to: afterWork, tone: "primary", needsProof: true },
            { id: "back", label: "Back to focus", to: "IN_FOCUS", tone: "default" },
          ]
        : [];

    case "AWAITING_VERIFICATION":
      return reviewer
        ? [
            { id: "verify", label: "Verify", to: "VERIFIED", tone: "primary" },
            { id: "reject", label: "Request changes", to: "REJECTED", tone: "danger", needsNote: true },
          ]
        : [];

    case "VERIFIED":
      return isStaff(a) ? [{ id: "close", label: "Close task", to: "CLOSED", tone: "primary" }] : [];

    case "REJECTED":
      return mine ? [{ id: "resume", label: "Resume work", to: "IN_FOCUS", tone: "primary" }] : [];

    case "CLOSED":
      return isStaff(a) ? [{ id: "reopen", label: "Reopen", to: "QUEUED", tone: "default" }] : [];
  }
}

const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/* Returns a new task with the new status and the history entries added */
export function applyAction(
  t: Task,
  action: Action,
  actor: Actor,
  opts?: { note?: string; proofs?: ProofFile[] },
): Task {
  const at = Date.now();
  const events: TaskEvent[] = [];
  let proofs = t.proofs;

  if (opts?.proofs?.length) {
    proofs = [...proofs, ...opts.proofs];
    events.push({
      id: uid(),
      kind: "event",
      who: actor.name,
      text: `submitted ${opts.proofs.length} proof ${opts.proofs.length === 1 ? "item" : "items"}`,
      at,
    });
  }

  events.push({
    id: uid(),
    kind: "event",
    who: actor.name,
    text: `changed status from ${STATUS_META[t.status].label} to ${STATUS_META[action.to].label}`,
    at,
  });

  if (opts?.note) {
    events.push({ id: uid(), kind: "comment", who: actor.name, text: opts.note, at });
  }

  return { ...t, status: action.to, proofs, events: [...t.events, ...events] };
}

export function ago(ts: number) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}