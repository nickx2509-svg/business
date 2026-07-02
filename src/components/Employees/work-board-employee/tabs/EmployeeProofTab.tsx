"use client";

import {
  Upload,
  Link2,
  FileText,
  CheckCircle2,
  Send,
  Sparkles,
  Clock3,
  AlertCircle,
  PlayCircle,
} from "lucide-react";
import { useState, useEffect } from "react";
import { useTaskActions } from "../../../../hook/task/useTaskAction";
import { toast } from "sonner";
import ProofSubmissionForm from "../../../task/ProofSubmissionForm";

type Props = {
  task: any;
};

function EmployeeProofTab({ task }: Props) {
  const { submitProof, getProofs, loading } = useTaskActions();

  const [summary, setSummary] = useState("");
  const [githubLink, setGithubLink] = useState("");
  const [previewLink, setPreviewLink] = useState("");
  const [file, setFile] = useState<File | null>(null);

  const [proofs, setProofs] = useState<any[]>([]);
  const [taskData, setTaskData] = useState<any>(null);

  async function loadProofs() {
    try {
      const data = await getProofs(task._id);

      setTaskData(data.task);
      setProofs(data.task.proofs || []);
    } catch {
      toast.error("Failed to load proofs");
    }
  }

  useEffect(() => {
    loadProofs();
  }, []);

  async function handleSubmitProof() {
    try {
      await submitProof(task._id, {
        summary,
        githubLink,
        previewLink,
        file,
      });

      toast.success("Proof submitted");

      setSummary("");
      setGithubLink("");
      setPreviewLink("");
      setFile(null);

      loadProofs();
    } catch {
      toast.error("Failed to submit proof");
    }
  }
  const taskStatus = taskData?.status;
  return (
    <div className="space-y-6">
      {/* HERO */}

      <div
        className="
          relative

          overflow-hidden

          rounded-[28px]

          border border-[#32322F]

          bg-[#262624]

          p-7
        "
      >
        {/* GLOW */}

        <div
          className="
            absolute

            top-[-120px]
            right-[-120px]

            w-[240px]
            h-[240px]

            rounded-full

            bg-[#6DB2F8]/10

            blur-[90px]
          "
        />

        {/* CONTENT */}

        <div className="relative z-10">
          <div className="flex items-center gap-2">
            <div
              className="
                w-[28px]
                h-[28px]

                rounded-full

                bg-[rgba(109,178,248,0.14)]

                border border-[rgba(109,178,248,0.24)]

                flex items-center justify-center
              "
            >
              <Sparkles size={14} className="text-[#A8D2FF]" />
            </div>

            <span
              className="
                text-[12px]
                uppercase
                tracking-[0.08em]

                text-[#A8D2FF]

                font-semibold
              "
            >
              Proof Submission
            </span>
          </div>

          <h2
            className="
              mt-4

              text-[28px]

              leading-[1.15]

              font-semibold

              text-[#F5F3EF]
            "
          >
            Show the outcome of your work.
          </h2>

          <p
            className="
              mt-3

              max-w-[720px]

              text-[14px]

              leading-[1.7]

              text-[#8A847D]
            "
          >
            Upload execution proof, implementation details, screenshots,
            deployment links, PRs or walkthrough videos so managers can
            instantly verify the workflow outcome.
          </p>
        </div>
      </div>

      {/* PROGRESS */}

      <div className="grid grid-cols-3 gap-4">
        {/* STATUS */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 size={15} className="text-[#52C48A]" />

            <span className="text-[12px] uppercase tracking-wide text-[#7D7871]">
              Completion
            </span>
          </div>

          <h3 className="mt-4 text-[24px] font-semibold text-[#F5F3EF]">72%</h3>

          <p className="mt-1 text-[12px] text-[#8A847D]">
            Workflow execution completed
          </p>
        </div>

        {/* REVIEW */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <Clock3 size={15} className="text-[#E8A030]" />

            <span className="text-[12px] uppercase tracking-wide text-[#7D7871]">
              Review Time
            </span>
          </div>

          <h3 className="mt-4 text-[24px] font-semibold text-[#F5F3EF]">~8m</h3>

          <p className="mt-1 text-[12px] text-[#8A847D]">
            Estimated manager review
          </p>
        </div>

        {/* QUALITY */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <Sparkles size={15} className="text-[#6DB2F8]" />

            <span className="text-[12px] uppercase tracking-wide text-[#7D7871]">
              Proof Quality
            </span>
          </div>

          <h3 className="mt-4 text-[24px] font-semibold text-[#A8D2FF]">
            Strong
          </h3>

          <p className="mt-1 text-[12px] text-[#8A847D]">
            Enough context for approval
          </p>
        </div>
      </div>

      {/* SUBMISSION AREA */}
      {/* SUBMISSION AREA */}

      {taskStatus === "PROOF_SUBMITTED" && (
        <div
          className="
      rounded-[26px]
      border border-[rgba(82,196,138,0.18)]
      bg-[rgba(82,196,138,0.06)]
      p-6
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[#7EDBA8] font-semibold text-[18px]">
                Proof Successfully Submitted
              </h3>

              <p className="text-[#8FA18F] text-[13px] mt-1">
                Your proof has been submitted and is currently waiting for
                manager review.
              </p>
            </div>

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
              <Clock3 size={15} />
              Waiting For Review
            </div>
          </div>
        </div>
      )}

      {taskStatus === "VERIFIED" && (
        <div
          className="
      rounded-[26px]
      border border-[rgba(82,196,138,0.18)]
      bg-[rgba(82,196,138,0.06)]
      p-6
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[#7EDBA8] font-semibold text-[18px]">
                Task Verified
              </h3>

              <p className="text-[#8FA18F] text-[13px] mt-1">
                Your proof has been approved by management.
              </p>
            </div>

            <div
              className="
          h-[46px]
          px-5
          rounded-[16px]
          bg-[rgba(82,196,138,0.10)]
          border border-[rgba(82,196,138,0.20)]
          text-[#52C48A]
          text-[13px]
          font-medium
          flex items-center gap-2
        "
            >
              <CheckCircle2 size={15} />
              Verified
            </div>
          </div>
        </div>
      )}

      {taskStatus === "COMMITTED" && proofs.length > 0 && (
        <div
          className="
      rounded-[26px]
      border border-[rgba(255,120,120,0.18)]
      bg-[rgba(255,120,120,0.06)]
      p-6
    "
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-[#FF9A9A] font-semibold text-[18px]">
                Changes Requested
              </h3>

              <p className="text-[#D4A5A5] text-[13px] mt-1">
                Manager reviewed your submission and requested changes.
              </p>
            </div>

            <div
              className="
          h-[46px]
          px-5
          rounded-[16px]
          bg-[rgba(255,120,120,0.10)]
          border border-[rgba(255,120,120,0.20)]
          text-[#FF9A9A]
          text-[13px]
          font-medium
          flex items-center gap-2
        "
            >
              <AlertCircle size={15} />
              Revision Required
            </div>
          </div>
        </div>
      )}

      {(taskStatus === "IN_FOCUS" || taskStatus === "COMMITTED") && (
        <ProofSubmissionForm
          summary={summary}
          setSummary={setSummary}
          githubLink={githubLink}
          setGithubLink={setGithubLink}
          previewLink={previewLink}
          setPreviewLink={setPreviewLink}
          file={file}
          setFile={setFile}
          loading={loading}
          onSubmit={handleSubmitProof}
        />
      )}
      {taskData?.reviewNote && (
        <div
          className="
      rounded-[22px]
      border border-[rgba(232,160,48,0.18)]
      bg-[rgba(232,160,48,0.06)]
      p-5
    "
        >
          <div className="flex items-center gap-2">
            <AlertCircle size={16} className="text-[#E8A030]" />

            <h3
              className="
          text-[#F0B84A]
          text-[14px]
          font-medium
        "
            >
              Manager Review
            </h3>
          </div>

          <p
            className="
        mt-3
        text-[#B39A67]
        text-[13px]
        leading-[1.8]
      "
          >
            {taskData.reviewNote}
          </p>
        </div>
      )}
      {proofs.length > 0 && (
        <div className="rounded-[26px] border border-[#32322F] bg-[#262624] p-6">
          <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
            Submitted Proof
          </h3>

          {proofs.map((proof, index) => (
            <div
              key={index}
              className="mt-5 rounded-[20px] border border-[#343431] bg-[#21211F] p-5"
            >
              {proof.summary && (
                <p className="text-[#D9D6D1]">{proof.summary}</p>
              )}

              {proof.githubLink && (
                <a
                  href={proof.githubLink}
                  target="_blank"
                  rel="noreferrer"
                  className="block mt-3 text-[#6DB2F8]"
                >
                  Github Link
                </a>
              )}

              {proof.previewLink && (
                <a
                  href={proof.previewLink}
                  target="_blank"
                  rel="noreferrer"
                  className="block mt-3 text-[#52C48A]"
                >
                  Preview Link
                </a>
              )}

              {proof.url && (
                <img
                  src={proof.url}
                  alt="Proof"
                  className="mt-4 w-full h-[600px] rounded-[16px] border border-[#343431]"
                />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default EmployeeProofTab;
