// components/DashboardPagesAllRoles/Employee/activity/ActivityEventRow.tsx
"use client";

import { ActivityEvent } from "@/hook/useActivity";

const EVENT_CONFIG: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  TASK_CREATED: { label: "Task created", color: "#8b7cf6", bg: "#1e1640" },
  TASK_COMMITTED: { label: "Committed", color: "#888", bg: "#242424" },
  TASK_STARTED: { label: "Focus started", color: "#8b7cf6", bg: "#1e1640" },
  TASK_STOPPED: { label: "Focus stopped", color: "#555", bg: "#1e1e1e" },
  TASK_PROOF_ADDED: {
    label: "Proof submitted",
    color: "#e8a020",
    bg: "#2a1f08",
  },
  TASK_VERIFIED: { label: "Verified", color: "#3aaa6e", bg: "#153a26" },
  TASK_REJECTED: { label: "Rejected", color: "#c0504f", bg: "#301414" },
  TASK_BLOCKED: { label: "Blocked", color: "#c0504f", bg: "#301414" },
  TASK_CLOSED: { label: "Closed", color: "#555", bg: "#1e1e1e" },
};

type Props = { event: ActivityEvent };

export default function ActivityEventRow({ event }: Props) {
  const cfg = EVENT_CONFIG[event.type] ?? {
    label: event.type,
    color: "#555",
    bg: "#1e1e1e",
  };

  const time = new Date(event.createdAt).toLocaleString("en-US", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });

  const who = event.userId?.name ?? "System";

  return (
    <div
      className="flex items-start gap-4 px-4 py-3 rounded-xl transition-colors"
      style={{ background: "#242424" }}
      onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
      onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
    >
      {/* type badge */}
      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium shrink-0 mt-0.5"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </span>

      {/* message */}
      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-foreground">
          {event.taskId?.title ?? "Unknown task"}
        </p>
        <p className="text-[11px] text-muted mt-0.5">{who}</p>
      </div>

      {/* time */}
      <p className="text-[11px] shrink-0" style={{ color: "#555" }}>
        {time}
      </p>
    </div>
  );
}
