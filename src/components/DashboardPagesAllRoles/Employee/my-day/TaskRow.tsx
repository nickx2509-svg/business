"use client";

import { Task } from "@/hook/useTask";
import axios from "axios";
import { useState } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import ProofModal from "./ProofModal";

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
  BLOCKED: {
    label: "Blocked",
    color: "#c0504f",
    bg: "#301414",
    border: "#3d1a1a",
  },
  CLOSED: { label: "Closed", color: "#444", bg: "#1a1a1a", border: "#252525" },
};

const PRIORITY_CONFIG: Record<string, { label: string; color: string }> = {
  HIGH: { label: "High", color: "#c0504f" },
  MEDIUM: { label: "Medium", color: "#888" },
  LOW: { label: "Low", color: "#3aaa6e" },
};

type Props = {
  task: Task;
  refetch: () => void;
};

export default function TaskRow({ task, refetch }: Props) {
  const [loading, setLoading] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);

  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;
  const pCfg = PRIORITY_CONFIG[task.priority] ?? PRIORITY_CONFIG.MEDIUM;

  const isDone = task.status === "VERIFIED" || task.status === "CLOSED";
  const isOverdue =
    task.deadline && new Date(task.deadline) < new Date() && !isDone;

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
    <>
      <div
        className="rounded-xl transition-colors duration-150"
        style={{ background: "#242424", borderLeft: `2px solid ${cfg.border}` }}
      >
        {/* TOP ROW */}
        <div
          className="px-3 py-3 flex items-center gap-3 cursor-pointer rounded-xl hover:bg-[#2a2a2a] transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="text-muted shrink-0">
            {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
          </span>

          <div
            className="w-1.5 h-1.5 rounded-full shrink-0"
            style={{ background: cfg.color }}
          />

          <p
            className={`text-[13px] flex-1 min-w-0 truncate ${isDone ? "line-through text-muted" : "text-foreground"}`}
          >
            {task.title}
          </p>

          <span className="text-[10px] shrink-0" style={{ color: pCfg.color }}>
            {pCfg.label}
          </span>

          <span
            className="text-[9px] px-2 py-1 rounded-full shrink-0"
            style={{ background: cfg.bg, color: cfg.color }}
          >
            {cfg.label}
          </span>
        </div>

        {/* EXPANDED */}
        {expanded && (
          <div
            className="px-8 pb-4 flex flex-col gap-3"
            style={{ borderTop: "1px solid #2e2e2e" }}
          >
            {/* description */}
            <p className="text-[12px] text-muted leading-relaxed pt-3">
              {task.description || "No description"}
            </p>

            {/* meta */}
            <div className="flex items-center gap-4">
              {task.deadline && (
                <span
                  className="text-[11px]"
                  style={{ color: isOverdue ? "#c0504f" : "#666" }}
                >
                  Due{" "}
                  {new Date(task.deadline).toLocaleDateString("en-US", {
                    day: "numeric",
                    month: "short",
                  })}
                  {isOverdue && " · Overdue"}
                </span>
              )}
              {!!task.expectedMinutes && task.expectedMinutes > 0 && (
                <span className="text-[11px] text-muted">
                  Est {task.expectedMinutes}m
                </span>
              )}
            </div>

            {/* action button — bottom right */}
            <div
              className="flex justify-end"
              onClick={(e) => e.stopPropagation()}
            >
              {task.status === "QUEUED" && (
                <button
                  disabled={loading}
                  onClick={() => handleAction("commit")}
                  className="text-[12px] px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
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
                  className="text-[12px] px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
                  style={{
                    background: "#1e1640",
                    color: "#8b7cf6",
                    border: "1px solid #2d2358",
                  }}
                >
                  {loading ? "..." : "Start Focus"}
                </button>
              )}
              {task.status === "IN_FOCUS" &&
                (task.proofRequired ? (
                  <button
                    onClick={() => setProofOpen(true)}
                    className="text-[12px] px-4 py-1.5 rounded-lg transition-colors"
                    style={{
                      background: "#153a26",
                      color: "#3aaa6e",
                      border: "1px solid #1f4d33",
                    }}
                  >
                    Submit Proof
                  </button>
                ) : (
                  <button
                    disabled={loading}
                    onClick={() => handleAction("stop-focus")}
                    className="text-[12px] px-4 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
                    style={{
                      background: "#153a26",
                      color: "#3aaa6e",
                      border: "1px solid #1f4d33",
                    }}
                  >
                    {loading ? "..." : "Mark Done"}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>

      {/* PROOF MODAL */}
      {proofOpen && (
        <ProofModal
          taskId={task._id}
          onClose={() => setProofOpen(false)}
          onSuccess={() => {
            setProofOpen(false);
            refetch();
          }}
        />
      )}
    </>
  );
}
