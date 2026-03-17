"use client";

import { Task } from "@/hook/useTask";
import { X } from "lucide-react";
import TaskTimeline from "../../Layout/timeline/TaskTimeLine";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  QUEUED: { label: "Queued", color: "#555", bg: "#242424" },
  COMMITTED: { label: "Committed", color: "#888", bg: "#242424" },
  IN_FOCUS: { label: "In Focus", color: "#8b7cf6", bg: "#1e1640" },
  PROOF_SUBMITTED: {
    label: "Proof Submitted",
    color: "#e8a020",
    bg: "#2a1f08",
  },
  VERIFIED: { label: "Verified", color: "#3aaa6e", bg: "#153a26" },
  REJECTED: { label: "Rejected", color: "#c0504f", bg: "#301414" },
  BLOCKED: { label: "Blocked", color: "#c0504f", bg: "#301414" },
  CLOSED: { label: "Closed", color: "#444", bg: "#1a1a1a" },
};

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: "#c0504f",
  MEDIUM: "#888",
  LOW: "#3aaa6e",
  URGENT: "#e8a020",
};

type Props = {
  task: Task;
  onClose: () => void;
  refetch: () => void;
};

export default function AdminTaskDrawer({ task, onClose, refetch }: Props) {
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;

  return (
    <div
      className="fixed top-0 right-0 h-full w-[340px] flex flex-col z-40"
      style={{ background: "#1e1e1e", borderLeft: "1px solid #2a2a2a" }}
    >
      {/* header */}
      <div
        className="px-5 py-4 flex items-start justify-between shrink-0"
        style={{ borderBottom: "1px solid #252525" }}
      >
        <div className="flex-1 min-w-0 pr-3">
          <p className="text-[14px] font-medium text-foreground leading-snug">
            {task.title}
          </p>
          <span
            className="inline-block text-[9px] px-2 py-0.5 rounded-full mt-1.5"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {cfg.label}
          </span>
        </div>
        <button
          onClick={onClose}
          className="text-muted hover:text-foreground transition-colors shrink-0 mt-0.5"
        >
          <X size={15} />
        </button>
      </div>

      {/* body */}
      <div className="flex-1 overflow-y-auto px-5 py-4 flex flex-col gap-5">
        {/* description */}
        <div>
          <p
            className="text-[10px] uppercase tracking-widest mb-2"
            style={{ color: "#3a3a3a" }}
          >
            Description
          </p>
          <p className="text-[12px] leading-relaxed" style={{ color: "#777" }}>
            {task.description || "No description added"}
          </p>
        </div>

        {/* details */}
        <div>
          <p
            className="text-[10px] uppercase tracking-widest mb-2"
            style={{ color: "#3a3a3a" }}
          >
            Details
          </p>
          <div
            className="flex flex-col"
            style={{ borderTop: "1px solid #252525" }}
          >
            {[
              {
                label: "Priority",
                value: task.priority,
                valueColor: PRIORITY_COLOR[task.priority] ?? "#888",
              },
              {
                label: "Deadline",
                value: task.deadline
                  ? new Date(task.deadline).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "—",
                valueColor: undefined,
              },
              {
                label: "Est. time",
                value: task.expectedMinutes ? `${task.expectedMinutes}m` : "—",
                valueColor: undefined,
              },
              {
                label: "Proof required",
                value: task.proofRequired ? "Yes" : "No",
                valueColor: undefined,
              },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between py-2.5"
                style={{ borderBottom: "1px solid #252525" }}
              >
                <span className="text-[12px]" style={{ color: "#555" }}>
                  {row.label}
                </span>
                <span
                  className="text-[12px]"
                  style={{ color: row.valueColor ?? "#ececec" }}
                >
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-px" style={{ background: "#252525" }}>
          <TaskTimeline taskId={task._id} />
        </div>

        {/* proof files */}
        {task.proofs && task.proofs.length > 0 && (
          <div>
            <p
              className="text-[10px] uppercase tracking-widest mb-2"
              style={{ color: "#3a3a3a" }}
            >
              Proof submitted
            </p>
            <div className="flex flex-col gap-2">
              {task.proofs.map(
                (proof, i) =>
                  proof.url && (
                    <a
                      key={i}
                      href={proof.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-2 rounded-lg text-[12px] transition-colors"
                      style={{ background: "#242424", color: "#8b7cf6" }}
                    >
                      View proof {i + 1}
                      {proof.note && (
                        <span className="text-muted ml-1">— {proof.note}</span>
                      )}
                    </a>
                  ),
              )}
            </div>
          </div>
        )}
      </div>

      {/* footer — admin info only */}
      <div
        className="px-5 py-4 shrink-0"
        style={{ borderTop: "1px solid #252525" }}
      >
        <p className="text-center text-[12px]" style={{ color: "#444" }}>
          Admin view — read only
        </p>
      </div>
    </div>
  );
}
