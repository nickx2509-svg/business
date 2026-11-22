import { Check, X } from "lucide-react";
import { taskApi, useTask, type Priority, type Status } from "../../hook/useTask";

export const HL = { blue: "#70B8FE", gray: "#E2E4E8", amber: "#C98D51", rose: "#DE6E78", dim: "#7F7A69" };

export const STAGE: Record<Status, { label: string; c: string }> = {
  QUEUED: { label: "Queued", c: "#8A8D91" },
  COMMITTED: { label: "Planned", c: "#A9ACB1" },
  IN_FOCUS: { label: "In progress", c: HL.blue },
  PROOF_REQUIRED: { label: "Evidence due", c: HL.amber },
  AWAITING_VERIFICATION: { label: "Pending approval", c: HL.amber },
  VERIFIED: { label: "Approved", c: HL.gray },
  REJECTED: { label: "Rework", c: HL.rose },
  CLOSED: { label: "Closed", c: "#5A5D61" },
};

export const PRIORITY: Record<Priority, { label: string; c: string }> = {
  URGENT: { label: "Urgent", c: HL.rose }, HIGH: { label: "High", c: HL.amber }, MEDIUM: { label: "Medium", c: HL.gray }, LOW: { label: "Low", c: "#7F7A69" },
};

export const Mark = ({ status }: { status: Status }) => {
  const s = STAGE[status];
  return <span className="inline-flex items-center gap-2 whitespace-nowrap text-[13.5px] text-fg"><i className="h-2 w-2 rounded-full" style={{ background: s.c }} />{s.label}</span>;
};

export const PriorityMark = ({ p }: { p: Priority }) => {
  const x = PRIORITY[p];
  return <span className="inline-flex items-center gap-2 text-[13.5px] text-fg"><i className="h-2 w-2 rounded-full" style={{ background: x.c }} />{x.label}</span>;
};

/* ✓ in blue when proof is required, ✕ in gray when it is not */
export const ProofMark = ({ required }: { required: boolean }) =>
  required
    ? <span title="Proof required" aria-label="Proof required" className="inline-flex"><Check size={19} strokeWidth={2.6} style={{ color: HL.blue }} /></span>
    : <span title="No proof needed" aria-label="No proof needed" className="inline-flex"><X size={18} strokeWidth={2.2} style={{ color: "#5A5D61" }} /></span>;

export const shortDate = (iso: string | null) => (iso ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso)) : "—");