"use client";

import { Task } from "@/hook/useTask";
import { useState } from "react";
import axios from "axios";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; bg: string; border: string }
> = {
  QUEUED: { label: "Queued", color: "#555", bg: "#242424", border: "#2e2e2e" },
  COMMITTED: {
    label: "Committed",
    color: "#888",
    bg: "#242424",
    border: "#353535",
  },
  IN_FOCUS: {
    label: "In Focus",
    color: "#8b7cf6",
    bg: "#1e1640",
    border: "#2d2358",
  },
  PROOF_SUBMITTED: {
    label: "Proof Submitted",
    color: "#e8a020",
    bg: "#2a1f08",
    border: "#3a2a10",
  },
  VERIFIED: {
    label: "Verified",
    color: "#3aaa6e",
    bg: "#153a26",
    border: "#1f4d33",
  },
  REJECTED: {
    label: "Rejected",
    color: "#c0504f",
    bg: "#301414",
    border: "#3d1a1a",
  },
};

type Props = {
  task: Task;
  refetch: () => void;
};

export default function TodayTaskQuickRow({ task, refetch }: Props) {
  const [loading, setLoading] = useState(false);
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;

  async function handleAction(action: string) {
    try {
      setLoading(true);
      await axios.post(
        `/api/tasks/${task._id}/${action}`,
        {},
        { withCredentials: true },
      );
      refetch();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex items-center gap-3 px-4 py-3 rounded-xl"
      style={{
        background: "#242424",
        borderLeft: `2px solid ${cfg.border}`,
      }}
    >
      <div
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ background: cfg.color }}
      />

      <div className="flex-1 min-w-0">
        <p className="text-[13px] text-foreground truncate">{task.title}</p>
        <p className="text-[11px] text-muted mt-0.5">
          {task.deadline
            ? new Date(task.deadline).toLocaleDateString("en-US", {
                day: "numeric",
                month: "short",
              })
            : "No deadline"}
        </p>
      </div>

      <span
        className="text-[9px] px-2 py-1 rounded-full font-medium shrink-0"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </span>

      {task.status === "QUEUED" && (
        <button
          disabled={loading}
          onClick={() => handleAction("commit")}
          className="text-[11px] px-3 py-1 rounded-lg disabled:opacity-40 transition-colors shrink-0"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          {loading ? "..." : "Commit"}
        </button>
      )}

      {task.status === "COMMITTED" && (
        <button
          disabled={loading}
          onClick={() => handleAction("start-focus")}
          className="text-[11px] px-3 py-1 rounded-lg disabled:opacity-40 transition-colors shrink-0"
          style={{
            background: "#1e1640",
            color: "#8b7cf6",
            border: "1px solid #2d2358",
          }}
        >
          {loading ? "..." : "Start"}
        </button>
      )}
    </div>
  );
}
