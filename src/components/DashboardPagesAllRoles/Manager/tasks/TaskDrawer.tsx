"use client";

import { Task } from "@/hook/useTask";
import { useState } from "react";
import { X } from "lucide-react";
import axios from "axios";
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

type Props = {
  task: Task;
  onClose: () => void;
  refetch: () => void;
};

export default function ManagerTaskDrawer({ task, onClose, refetch }: Props) {
  const [loading, setLoading] = useState(false);
  const [rejectNote, setRejectNote] = useState("");
  const [showReject, setShowReject] = useState(false);
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;

  async function handleVerify() {
    try {
      setLoading(true);
      await axios.post(
        `/api/tasks/${task._id}/verify`,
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

  async function handleReject() {
    try {
      setLoading(true);
      await axios.post(
        `/api/tasks/${task._id}/reject`,
        { note: rejectNote },
        { withCredentials: true },
      );
      refetch();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setShowReject(false);
    }
  }
  console.log("MANAGER TASK STATUS:", task.status, task.proofRequired);
  return (
    <div
      className="fixed top-0 right-0 h-full w-[340px] flex flex-col z-40"
      style={{ background: "#1e1e1e", borderLeft: "1px solid #2a2a2a" }}
    >
      {/* header */}
      <div
        className="px-5 py-4 flex items-start justify-between"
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

        {/* proof files — show if submitted */}
        {task.status === "PROOF_SUBMITTED" && task.proofs?.length > 0 && (
          <div>
            <p
              className="text-[10px] uppercase tracking-widest mb-2"
              style={{ color: "#3a3a3a" }}
            >
              Proof submitted
            </p>
            <div className="flex flex-col gap-2">
              {task.proofs.map((proof, i) => (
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
              ))}
            </div>
          </div>
        )}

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
              { label: "Priority", value: task.priority },
              {
                label: "Deadline",
                value: task.deadline
                  ? new Date(task.deadline).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "—",
              },
              {
                label: "Est. time",
                value: task.expectedMinutes ? `${task.expectedMinutes}m` : "—",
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
                <span className="text-[12px] text-foreground">{row.value}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="h-px" style={{ background: "#252525" }}>
          <TaskTimeline taskId={task._id} />
        </div>

        {/* reject note input — shows when reject clicked */}
        {showReject && (
          <div>
            <p
              className="text-[10px] uppercase tracking-widest mb-2"
              style={{ color: "#c0504f" }}
            >
              Reason for rejection
            </p>
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              placeholder="Tell the employee what to fix..."
              rows={3}
              className="w-full rounded-xl px-3 py-2.5 text-[13px] text-foreground resize-none outline-none"
              style={{ background: "#1a1a1a", border: "1px solid #3d1a1a" }}
            />
          </div>
        )}
      </div>

      {/* footer */}
      <div
        className="px-5 py-4 flex flex-col gap-2"
        style={{ borderTop: "1px solid #252525" }}
      >
        {(task.status === "PROOF_SUBMITTED" ||
          (task.status === "COMMITTED" && !task.proofRequired)) &&
          !showReject && (
            <>
              <button
                disabled={loading}
                onClick={handleVerify}
                className="w-full py-2.5 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
                style={{
                  background: "#153a26",
                  color: "#3aaa6e",
                  border: "1px solid #1f4d33",
                }}
              >
                {loading ? "..." : "Verify"}
              </button>
              <button
                onClick={() => setShowReject(true)}
                className="w-full py-2.5 rounded-lg text-[13px] font-medium transition-colors"
                style={{
                  background: "#301414",
                  color: "#c0504f",
                  border: "1px solid #3d1a1a",
                }}
              >
                Reject
              </button>
            </>
          )}

        {showReject && (
          <div className="flex gap-2">
            <button
              onClick={() => setShowReject(false)}
              className="flex-1 py-2.5 rounded-lg text-[13px] text-muted transition-colors"
              style={{ background: "#242424", border: "1px solid #2e2e2e" }}
            >
              Cancel
            </button>
            <button
              disabled={loading}
              onClick={handleReject}
              className="flex-1 py-2.5 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
              style={{
                background: "#301414",
                color: "#c0504f",
                border: "1px solid #3d1a1a",
              }}
            >
              {loading ? "..." : "Confirm Reject"}
            </button>
          </div>
        )}

        {!(
          task.status === "PROOF_SUBMITTED" ||
          (task.status === "COMMITTED" && !task.proofRequired)
        ) && (
          <p className="text-center text-[12px]" style={{ color: "#444" }}>
            {task.status === "VERIFIED"
              ? "Already verified"
              : task.status === "REJECTED"
                ? "Already rejected"
                : "Waiting for proof submission"}
          </p>
        )}
      </div>
    </div>
  );
}
