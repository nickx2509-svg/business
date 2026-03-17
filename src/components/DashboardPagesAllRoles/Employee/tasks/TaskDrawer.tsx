"use client";

import { Task } from "@/hook/useTask";
import { useState } from "react";
import { X } from "lucide-react";
import axios from "axios";
import ProofModal from "@/components/DashboardPagesAllRoles/Employee/my-day/ProofModal";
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

export default function TaskDrawer({ task, onClose, refetch }: Props) {
  const [loading, setLoading] = useState(false);
  const [proofOpen, setProofOpen] = useState(false);
  const cfg = STATUS_CONFIG[task.status] ?? STATUS_CONFIG.QUEUED;

  async function handleAction(action: string) {
    try {
      console.log("ACTION CLICKED:", action);

      setLoading(true);

      const res = await axios.post(
        `/api/tasks/${task._id}/${action}`,
        {},
        { withCredentials: true },
      );

      console.log("API RESPONSE:", res.data);

      await refetch();
    } catch (e: any) {
      console.log("API ERROR:", e?.response?.data || e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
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
            <p
              className="text-[12px] leading-relaxed"
              style={{ color: "#777" }}
            >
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
                  value: task.expectedMinutes
                    ? `${task.expectedMinutes}m`
                    : "—",
                },
                {
                  label: "Proof required",
                  value: task.proofRequired ? "Yes" : "No",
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
                  <span className="text-[12px] text-foreground">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
          {/* Task TimeLine */}
          <div className="h-px" style={{ background: "#252525" }}>
            <TaskTimeline taskId={task._id} />
          </div>
        </div>

        {/* footer — action button */}
        <div className="px-5 py-4" style={{ borderTop: "1px solid #252525" }}>
          {task.status === "QUEUED" && (
            <button
              disabled={loading}
              onClick={() => handleAction("commit")}
              className="w-full py-2.5 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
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
              className="w-full py-2.5 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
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
                className="w-full py-2.5 rounded-lg text-[13px] font-medium transition-colors"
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
                onClick={() => handleAction("mark-done")}
                className="w-full py-2.5 rounded-lg text-[13px] font-medium disabled:opacity-40 transition-colors"
                style={{
                  background: "#153a26",
                  color: "#3aaa6e",
                  border: "1px solid #1f4d33",
                }}
              >
                {loading ? "..." : "Mark Done"}
              </button>
            ))}
          {(task.status === "VERIFIED" ||
            task.status === "CLOSED" ||
            task.status === "PROOF_SUBMITTED") && (
            <p className="text-center text-[12px]" style={{ color: "#444" }}>
              No action needed
            </p>
          )}
        </div>
      </div>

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
