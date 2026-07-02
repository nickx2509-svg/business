"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  XCircle,
  Clock3,
  User,
  Calendar,
  Link2,
  Github,
  FileImage,
  ShieldCheck,
} from "lucide-react";
import { useTaskActions } from "../../../hook/task/useTaskAction";
type Props = {
  task: any;
};
function AdminProofTab({ task }: Props) {
  const { getProofs, verifyTask, rejectTask, loading } = useTaskActions();
  const [taskData, setTaskData] = useState<any>(null);

  const [reviewNote, setReviewNote] = useState("");
  async function loadTask() {
    try {
      const data = await getProofs(task._id);

      if (!data) {
        console.log("NO DATA RETURNED");
        return;
      }

      setTaskData(data.task);
    } catch (err) {
      console.log("LOAD ERROR:", err);
    }
  }
  useEffect(() => {
    loadTask();
  }, []);
  console.log(taskData);
  const taskStatus = taskData?.status;
  return (
    <div className="space-y-6">
      {/* HEADER */}
      {taskStatus === "VERIFIED" && (
        <div
          className="
      rounded-[24px]
      border border-[rgba(82,196,138,0.18)]
      bg-[rgba(82,196,138,0.06)]
      p-5
    "
        >
          <div className="flex items-center gap-3">
            <CheckCircle2 size={20} className="text-[#52C48A]" />

            <div>
              <h3 className="text-[#7EDBA8] font-medium">Task Verified</h3>

              <p className="text-[#8FA18F] text-[13px] mt-1">
                This proof has already been approved.
              </p>
            </div>
          </div>
        </div>
      )}

      <div
        className="
          rounded-[28px]
          border border-[#32322F]
          bg-[#262624]
          p-7
        "
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[#7D7871] text-[12px] uppercase tracking-wider">
              Proof Review
            </p>

            <h2 className="mt-2 text-[28px] font-semibold text-[#F5F3EF]">
              Employee Task Submission
            </h2>

            <p className="mt-2 text-[#8A847D] text-[14px]">
              Review employee proof before verifying task completion.
            </p>
          </div>

          <div
            className={`
    h-[42px]
    px-4
    rounded-full
    flex items-center gap-2
    ${
      taskStatus === "VERIFIED"
        ? "bg-[rgba(82,196,138,0.12)] border border-[rgba(82,196,138,0.20)]"
        : taskStatus === "COMMITTED"
          ? "bg-[rgba(255,90,90,0.12)] border border-[rgba(255,90,90,0.20)]"
          : "bg-[rgba(232,160,48,0.12)] border border-[rgba(232,160,48,0.20)]"
    }
  `}
          >
            {taskStatus === "VERIFIED" ? (
              <>
                <CheckCircle2 size={14} className="text-[#52C48A]" />

                <span className="text-[#52C48A] text-[13px] font-medium">
                  Verified
                </span>
              </>
            ) : taskStatus === "COMMITTED" ? (
              <>
                <XCircle size={14} className="text-[#FF7373]" />

                <span className="text-[#FF7373] text-[13px] font-medium">
                  Rejected
                </span>
              </>
            ) : (
              <>
                <Clock3 size={14} className="text-[#E8A030]" />

                <span className="text-[#E8A030] text-[13px] font-medium">
                  Awaiting Review
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* TASK INFO */}

      <div className="grid grid-cols-4 gap-4">
        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <User className="text-[#6DB2F8]" size={18} />

          <p className="mt-3 text-[#7D7871] text-[12px] uppercase">Employee</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">
            {taskData?.assignedTo?.name}
          </h3>
        </div>

        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <Calendar className="text-[#52C48A]" size={18} />

          <p className="mt-3 text-[#7D7871] text-[12px] uppercase">Submitted</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">
            {taskData?.deadline
              ? new Date(taskData.deadline).toLocaleDateString()
              : "No Deadline"}{" "}
          </h3>
        </div>

        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <ShieldCheck className="text-[#A8D2FF]" size={18} />

          <p className="mt-3 text-[#7D7871] text-[12px] uppercase">Priority</p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">
            {taskData?.priority}
          </h3>
        </div>

        <div className="rounded-[22px] border border-[#32322F] bg-[#262624] p-5">
          <CheckCircle2 className="text-[#52C48A]" size={18} />

          <p className="mt-3 text-[#7D7871] text-[12px] uppercase">
            Completion
          </p>

          <h3 className="mt-2 text-[#F5F3EF] font-medium">100%</h3>
        </div>
      </div>

      {/* SUMMARY */}

      <div
        className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
          Completion Summary
        </h3>

        <p className="mt-4 text-[#B7B1AA] leading-[1.8] text-[14px]">
          {taskData?.proofs?.[0]?.summary || "No summary"}{" "}
        </p>
      </div>

      {/* LINKS */}

      <div className="grid grid-cols-2 gap-4">
        <div
          className="
            rounded-[22px]
            border border-[#32322F]
            bg-[#262624]
            p-5
          "
        >
          <div className="flex items-center gap-3">
            <Github className="text-[#6DB2F8]" size={18} />

            <span className="text-[#F5F3EF] font-medium"></span>
          </div>

          <p className="mt-4 text-[#6DB2F8] break-all">
            <a href={taskData?.proofs?.[0]?.githubLink}>Github</a>
          </p>
        </div>

        <div
          className="
            rounded-[22px]
            border border-[#32322F]
            bg-[#262624]
            p-5
          "
        >
          <div className="flex items-center gap-3">
            <Link2 className="text-[#52C48A]" size={18} />

            <span className="text-[#F5F3EF] font-medium">Preview Link</span>
          </div>

          <p className="mt-4 text-[#52C48A] break-all">
            <a href={taskData?.proofs?.[0]?.previewLink}>Preview</a>
          </p>
        </div>
      </div>

      {/* SCREENSHOT */}

      <div
        className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <div className="flex items-center gap-3">
          <FileImage size={18} className="text-[#A8D2FF]" />

          <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
            Submitted Screenshot
          </h3>
        </div>

        {taskData?.proofs?.[0]?.url && (
          <img
            src={taskData.proofs[0].url}
            alt="proof"
            className="
      mt-5
      w-full
      rounded-[20px]
      border border-[#343431]
    "
          />
        )}
      </div>

      {/* REVIEW NOTE */}

      {taskStatus === "PROOF_SUBMITTED" && (
        <div
          className="
          rounded-[26px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
        >
          <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
            Review Notes
          </h3>

          <textarea
            value={reviewNote}
            onChange={(e) => setReviewNote(e.target.value)}
            placeholder="Write review feedback..."
            className="
    mt-4
    w-full
    h-[140px]
    rounded-[18px]
    bg-[#21211F]
    border border-[#343431]
    p-4
    text-[#F5F3EF]
    outline-none
    resize-none
  "
          />
        </div>
      )}

      {/* ACTIONS */}

      {taskStatus === "PROOF_SUBMITTED" && (
        <div className="flex gap-4">
          <button
            disabled={loading}
            onClick={async () => {
              await verifyTask(task._id, reviewNote);

              loadTask();
            }}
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
            <CheckCircle2 size={18} />
            Verify Task
          </button>

          <button
            disabled={loading}
            onClick={async () => {
              await rejectTask(task._id, reviewNote);

              loadTask();
            }}
            className="
            h-[46px]
px-5            rounded-[18px]
            bg-[rgba(255,90,90,0.12)]
            border border-[rgba(255,90,90,0.20)]
            text-[#FF7373]
            font-medium
            flex items-center gap-2
          "
          >
            <XCircle size={18} />
            Reject Task
          </button>
        </div>
      )}
    </div>
  );
}

export default AdminProofTab;
