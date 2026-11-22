export type Status =
  | "QUEUED"
  | "COMMITTED"
  | "IN_FOCUS"
  | "PROOF_REQUIRED"
  | "AWAITING_VERIFICATION"
  | "VERIFIED"
  | "REJECTED"
  | "CLOSED";

export type Priority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";
export type ProofType = "IMAGE" | "TEXT" | "FILE" | "VOICE";

export type ProofKind = "IMAGE" | "PDF" | "DOC" | "AUDIO" | "TEXT";

export type ProofFile = {
  id: string;
  name: string;
  kind: ProofKind;
  size: number;
  url?: string;   // temporary browser link for now. Later: Cloudinary URL
  note?: string;  // for text proof
  by: string;
  at: number;
};

export type TaskEvent = {
  id: string;
  kind: "event" | "comment";
  who: string;
  text: string;
  at: number;
};

export type Task = {
  id: string;
  key: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  assignee: string;
  createdBy: string;
  project: string;
  dueIn: number | null; // days from today. Negative = past.
  proof: ProofType | null; // null = no proof required
  proofs: ProofFile[];
  events: TaskEvent[];
};

/* Tailwind needs full class names, so they are written out here. */
export const STATUS_META: Record<Status, { label: string; cls: string; dot: string }> = {
  QUEUED: { label: "Queued", cls: "bg-st-queued-soft text-st-queued", dot: "bg-st-queued" },
  COMMITTED: { label: "Committed", cls: "bg-st-committed-soft text-st-committed", dot: "bg-st-committed" },
  IN_FOCUS: { label: "In focus", cls: "bg-st-focus-soft text-st-focus", dot: "bg-st-focus" },
  PROOF_REQUIRED: { label: "Proof required", cls: "bg-st-proof-soft text-st-proof", dot: "bg-st-proof" },
  AWAITING_VERIFICATION: { label: "Awaiting verification", cls: "bg-st-blocked-soft text-st-blocked", dot: "bg-st-blocked" },
  VERIFIED: { label: "Verified", cls: "bg-st-verified-soft text-st-verified", dot: "bg-st-verified" },
  REJECTED: { label: "Rejected", cls: "bg-st-rejected-soft text-st-rejected", dot: "bg-st-rejected" },
  CLOSED: { label: "Closed", cls: "bg-st-closed-soft text-st-closed", dot: "bg-st-closed" },
};

export const STATUS_ORDER: Status[] = [
  "QUEUED",
  "COMMITTED",
  "IN_FOCUS",
  "PROOF_REQUIRED",
  "AWAITING_VERIFICATION",
  "REJECTED",
  "VERIFIED",
  "CLOSED",
];

export const DONE: Status[] = ["VERIFIED", "CLOSED"];

export const PRIORITY_ORDER: Priority[] = ["URGENT", "HIGH", "MEDIUM", "LOW"];
export const PRIORITY_LABEL: Record<Priority, string> = {
  URGENT: "Urgent",
  HIGH: "High",
  MEDIUM: "Medium",
  LOW: "Low",
};

export const PROOF_LABEL: Record<ProofType, string> = {
  IMAGE: "Photo",
  TEXT: "Text",
  FILE: "File",
  VOICE: "Voice",
};

export const PROJECTS = ["Facilities", "Finance ops", "Site audit", "No project"];
export const PEOPLE = ["Rahul", "Naman", "Priya", "Aman"];

/* "ME" is replaced by the signed-in user's name when the page loads. */
const BASE: Omit<Task, "createdBy" | "proofs" | "events">[] = [  { id: "t-482", key: "ARG-482", title: "Monthly safety check", status: "AWAITING_VERIFICATION", priority: "HIGH", assignee: "Rahul", project: "Facilities", dueIn: 0, proof: "IMAGE" },
  { id: "t-479", key: "ARG-479", title: "Generator room inspection", status: "AWAITING_VERIFICATION", priority: "MEDIUM", assignee: "Naman", project: "Facilities", dueIn: 1, proof: "IMAGE" },
  { id: "t-471", key: "ARG-471", title: "Vendor invoice reconciliation", status: "AWAITING_VERIFICATION", priority: "MEDIUM", assignee: "Priya", project: "Finance ops", dueIn: 2, proof: "FILE" },
  { id: "t-468", key: "ARG-468", title: "Fire extinguisher check", status: "IN_FOCUS", priority: "URGENT", assignee: "Rahul", project: "Facilities", dueIn: 0, proof: "IMAGE" },
  { id: "t-465", key: "ARG-465", title: "Site photos for audit", status: "REJECTED", priority: "HIGH", assignee: "Priya", project: "Site audit", dueIn: -1, proof: "IMAGE" },
  { id: "t-460", key: "ARG-460", title: "Quarterly audit photos", status: "PROOF_REQUIRED", priority: "MEDIUM", assignee: "Naman", project: "Site audit", dueIn: 3, proof: "IMAGE" },
  { id: "t-455", key: "ARG-455", title: "Lift maintenance report", status: "COMMITTED", priority: "LOW", assignee: "Rahul", project: "Facilities", dueIn: 5, proof: "FILE" },
  { id: "t-451", key: "ARG-451", title: "Update vendor contact list", status: "QUEUED", priority: "LOW", assignee: "Priya", project: "Finance ops", dueIn: 9, proof: null },
  { id: "t-447", key: "ARG-447", title: "Replace lobby bulbs", status: "QUEUED", priority: "LOW", assignee: "Naman", project: "Facilities", dueIn: -3, proof: "IMAGE" },
  { id: "t-440", key: "ARG-440", title: "Review monthly expense report", status: "COMMITTED", priority: "HIGH", assignee: "ME", project: "Finance ops", dueIn: 2, proof: null },
  { id: "t-436", key: "ARG-436", title: "Send onboarding checklist", status: "IN_FOCUS", priority: "MEDIUM", assignee: "ME", project: "No project", dueIn: 1, proof: null },
  { id: "t-430", key: "ARG-430", title: "Water tank cleaning", status: "VERIFIED", priority: "MEDIUM", assignee: "Aman", project: "Facilities", dueIn: -6, proof: "IMAGE" },
  { id: "t-425", key: "ARG-425", title: "Reconcile bank statement", status: "VERIFIED", priority: "HIGH", assignee: "Priya", project: "Finance ops", dueIn: -8, proof: "FILE" },
  { id: "t-418", key: "ARG-418", title: "Parking lot lighting audit", status: "CLOSED", priority: "LOW", assignee: "Rahul", project: "Site audit", dueIn: -14, proof: "IMAGE" },
  { id: "t-412", key: "ARG-412", title: "Annual insurance renewal", status: "QUEUED", priority: "URGENT", assignee: "Aman", project: "Finance ops", dueIn: -2, proof: "FILE" },
];

const now = Date.now();

export const DUMMY_TASKS: Task[] = BASE.map((t) => {
  const mine = t.assignee === "ME";
  return {
    ...t,
    createdBy: mine ? "ME" : "Manager",
    description:
      t.description ??
      `Follow the standard procedure for "${t.title}". Add a comment if anything looks unusual.`,
    proofs:
      t.status === "AWAITING_VERIFICATION"
        ? [
            {
              id: `p-${t.id}`,
              name: t.proof === "FILE" ? "reconciliation.pdf" : "site-photo.jpg",
              kind: t.proof === "FILE" ? "PDF" : "IMAGE",
              size: 482000,
              by: t.assignee,
              at: now - 30 * 60 * 1000,
            },
          ]
        : [],
    events: [
      {
        id: `e-${t.id}`,
        kind: "event" as const,
        who: mine ? "You" : "Manager",
        text: "created this task",
        at: now - 3 * 86400000,
      },
    ],
  };
});