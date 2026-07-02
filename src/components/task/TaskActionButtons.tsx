"use client";

import { Play, Pause, Send, CheckCircle2 } from "lucide-react";
import { useTaskActions } from "../../hook/task/useTaskAction";
import { useState } from "react";
import { TASK_ACTION_LABELS } from "../../lib/task-status";
import { useCurrentUser } from "../../hook/useCurrentUser";
type Props = {
  task: any;
  role: string;
  onSuccess?: () => void;
  setTab?: (tab: string) => void;
};
export default function TaskActionButtons({
  task,
  onSuccess,
  role,
  setTab,
}: Props) {
  const { user } = useCurrentUser();
  const currentUserId = user?.id;

  const canWork =
    task.assignedToUserId?._id?.toString() === currentUserId?.toString();
  const canVerify = role === "ADMIN";

  const { commitTask, startTask, stopTask, verifyTask, loading } =
    useTaskActions();

  async function handleCommit() {
    await commitTask(task._id);
    onSuccess?.();
  }

  async function handleStart() {
    await startTask(task._id);
    onSuccess?.();
  }

  async function handleStop() {
    await stopTask(task._id);
    onSuccess?.();
  }

  async function handleVerify() {
    await verifyTask(task._id);
    onSuccess?.();
  }

  console.log("USER", user);
  console.log("TASK", task);
  console.log("ASSIGNED", task.assignedToUserId);
  return (
    <div className="flex items-center gap-3 flex-wrap">
      {task.status === "QUEUED" && canWork && (
        <button
          disabled={loading}
          onClick={(e) => {
            e.stopPropagation();
            handleCommit();
          }}
          className="
            h-[46px]
            px-5
            rounded-[16px]

            bg-[rgba(184,138,74,0.12)]
            border border-[rgba(184,138,74,0.22)]

            text-[#E6C07B]

            text-[13px]
            font-medium

            flex items-center gap-2

            hover:scale-[1.02]
            transition-all

            disabled:opacity-50
          "
        >
          <Play size={15} />
          {TASK_ACTION_LABELS.COMMIT}
        </button>
      )}

      {task.status === "COMMITTED" && canWork && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleStart();
          }}
          disabled={loading}
          className="
            h-[46px]
            px-5
            rounded-[16px]

            bg-[rgba(120,98,180,0.14)]
            border border-[rgba(120,98,180,0.24)]

            text-[#C5B0FF]

            text-[13px]
            font-medium

            flex items-center gap-2

            hover:scale-[1.02]
            transition-all

            disabled:opacity-50
          "
        >
          <Play size={15} />
          {TASK_ACTION_LABELS.START}
        </button>
      )}

      {task.status === "IN_FOCUS" && canWork && (
        <>
          <button
            onClick={() => setTab?.("Proof")}
            className="
              h-[46px]
              px-5
              rounded-[16px]

              bg-[rgba(232,136,74,0.14)]
              border border-[rgba(232,136,74,0.24)]

              text-[#F0B084]

              text-[13px]
              font-medium

              flex items-center gap-2

              hover:scale-[1.02]
              transition-all
            "
          >
            <Send size={15} />
            {TASK_ACTION_LABELS.SUBMIT_PROOF}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleStop();
            }}
            disabled={loading}
            className="
              h-[46px]
              px-5
              rounded-[16px]

              bg-[rgba(109,178,248,0.12)]
              border border-[rgba(109,178,248,0.22)]

              text-[#A8D2FF]

              text-[13px]
              font-medium

              flex items-center gap-2

              hover:scale-[1.02]
              transition-all

              disabled:opacity-50
            "
          >
            <Pause size={15} />
            {TASK_ACTION_LABELS.STOP}
          </button>
        </>
      )}

      {task.status === "PROOF_SUBMITTED" && (
        <>
          {role === "EMPLOYEE" ? (
            <div
              className="
          h-[46px]
          px-5
          rounded-[16px]

          bg-[rgba(232,160,48,0.10)]
          border border-[rgba(232,160,48,0.20)]

          text-[#E8A030]

          text-[13px]
          font-medium

          flex items-center gap-2
        "
            >
              <Pause size={15} />
              Waiting For Review
            </div>
          ) : (
            <button
              disabled={loading}
              onClick={handleVerify}
              className="
          h-[46px]
          px-5
          rounded-[16px]

          bg-[rgba(82,196,138,0.10)]
          border border-[rgba(82,196,138,0.20)]

          text-[#7EDBA8]

          text-[13px]
          font-medium

          flex items-center gap-2

          hover:scale-[1.02]
          transition-all

          disabled:opacity-50
        "
            >
              <CheckCircle2 size={15} />
              {TASK_ACTION_LABELS.VERIFY}
            </button>
          )}
        </>
      )}
    </div>
  );
}
