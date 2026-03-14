"use client";

import { Task } from "@/hook/useTask";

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
};

type Props = {
  task: Task;
  isSelected: boolean;
  onClick: () => void;
  colClass: string;
};

export default function TaskTableRow({
  task,
  isSelected,
  onClick,
  colClass,
}: Props) {
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;
  const isDone = task.status === "VERIFIED" || task.status === "CLOSED";
  const isOverdue =
    task.deadline && new Date(task.deadline) < new Date() && !isDone;

  return (
    <div
      onClick={onClick}
      className={`grid ${colClass} gap-3 px-4 py-3 rounded-xl cursor-pointer transition-colors duration-150 items-center`}
      style={{
        background: isSelected ? "#2a2a2a" : "#242424",
        outline: isSelected ? "1px solid #333" : "none",
      }}
      onMouseEnter={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLElement).style.background = "#272727";
      }}
      onMouseLeave={(e) => {
        if (!isSelected)
          (e.currentTarget as HTMLElement).style.background = "#242424";
      }}
    >
      <div className="min-w-0">
        <p
          className={`text-[13px] truncate ${isDone ? "line-through text-muted" : "text-foreground"}`}
        >
          {task.title}
        </p>
        {task.description && (
          <p className="text-[11px] truncate mt-0.5" style={{ color: "#444" }}>
            {task.description}
          </p>
        )}
      </div>

      <div>
        <span
          className="text-[9px] px-2 py-1 rounded-full font-medium"
          style={{ background: cfg.bg, color: cfg.color }}
        >
          {cfg.label}
        </span>
      </div>

      <p
        className="text-[11px]"
        style={{ color: PRIORITY_COLOR[task.priority] ?? "#888" }}
      >
        {task.priority}
      </p>

      <p
        className="text-[11px]"
        style={{ color: isOverdue ? "#c0504f" : "#555" }}
      >
        {task.deadline
          ? new Date(task.deadline).toLocaleDateString("en-US", {
              day: "numeric",
              month: "short",
            })
          : "—"}
        {isOverdue && (
          <span className="block text-[10px]" style={{ color: "#c0504f" }}>
            Overdue
          </span>
        )}
      </p>
    </div>
  );
}
