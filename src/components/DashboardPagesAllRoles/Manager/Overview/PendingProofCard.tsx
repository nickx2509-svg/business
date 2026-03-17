"use client";

import { Task } from "@/hook/useTask";
import { useState } from "react";
import axios from "axios";

type Props = {
  task: Task;
};

export default function PendingProofCard({ task }: Props) {
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function handleAction(action: "verify" | "reject") {
    try {
      setLoading(true);
      await axios.post(
        `/api/tasks/${task._id}/${action}`,
        { reviewNote: "Sent back from overview" },
        { withCredentials: true },
      );
      setDone(true);
    } catch (e: any) {
      console.log("REAL ERROR:", e?.response?.data);
    } finally {
      setLoading(false);
    }
  }

  if (done) return null;

  const proofUrl = task.proofs?.[0]?.url ?? null;

  return (
    <div
      className="rounded-xl p-3 flex flex-col gap-3"
      style={{
        background: "#242424",
        borderLeft: "2px solid #2d2358",
      }}
    >
      <div>
        <p className="text-[13px] font-medium text-foreground">{task.title}</p>
        <p className="text-[11px] mt-0.5" style={{ color: "#555" }}>
          {task.deadline
            ? `Due ${new Date(task.deadline).toLocaleDateString("en-US", { day: "numeric", month: "short" })}`
            : "No deadline"}
        </p>
      </div>

      <div className="flex gap-2">
        <button
          disabled={loading}
          onClick={() => handleAction("verify")}
          className="text-[11px] px-3 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
          style={{
            background: "#153a26",
            color: "#3aaa6e",
            border: "1px solid #1f4d33",
          }}
        >
          {loading ? "..." : "Verify"}
        </button>

        <button
          disabled={loading}
          onClick={() => handleAction("reject")}
          className="text-[11px] px-3 py-1.5 rounded-lg disabled:opacity-40 transition-colors"
          style={{
            background: "#301414",
            color: "#c0504f",
            border: "1px solid #3d1a1a",
          }}
        >
          Reject
        </button>

        {proofUrl && (
          <a
            href={proofUrl}
            target="_blank"
            rel="noreferrer"
            className="text-[11px] px-3 py-1.5 rounded-lg transition-colors"
            style={{
              background: "#1e1640",
              color: "#8b7cf6",
              border: "1px solid #2d2358",
            }}
          >
            View Proof
          </a>
        )}
      </div>
    </div>
  );
}
