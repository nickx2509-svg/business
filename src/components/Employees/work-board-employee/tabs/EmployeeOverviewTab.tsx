"use client";

import {
  Play,
  Pause,
  Send,
  Clock3,
  Flag,
  AlertTriangle,
  CheckCircle2,
  Link2,
  TimerReset,
} from "lucide-react";
import TaskActionButtons from "../../../task/TaskActionButtons";
import { useRouter } from "next/navigation";

type Props = {
  task: any;
  role: string;
  setTab: (tab: string) => void;
};
const STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",
  QUEUED: "#8A8780",
  COMMITTED: "#D4A85A",
  PROOF_SUBMITTED: "#E8884A",
  VERIFIED: "#52C48A",
  BLOCKED: "#E8A030",
  REJECTED: "#E86060",
  CLOSED: "#5F5B55",
};

function getPriorityStyles(priority: string) {
  switch (priority) {
    case "HIGH":
      return {
        bg: "rgba(232,96,96,0.12)",
        border: "rgba(232,96,96,0.20)",
        text: "#F28B82",
      };

    case "MEDIUM":
      return {
        bg: "rgba(232,160,48,0.12)",
        border: "rgba(232,160,48,0.20)",
        text: "#F0B84A",
      };

    default:
      return {
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.20)",
        text: "#7EDBA8",
      };
  }
}

function EmployeeOverviewTab({ task, role, setTab }: Props) {
  const priorityStyles = getPriorityStyles(task.priority);
  const router = useRouter();

  return (
    <div className="space-y-6">
      {/* TOP ACTION BAR */}

      <div
        className="
          w-full

          min-h-[88px]

          rounded-[24px]

          border border-[#32322F]

          bg-[#262624]

          px-6 py-5

          flex items-center justify-between

          gap-5

          flex-wrap
        "
      >
        {/* LEFT */}

        <div>
          <div className="flex items-center gap-2">
            <div
              className="w-[8px] h-[8px] rounded-full"
              style={{
                background: STATUS_COLORS[task.status],
              }}
            />

            <span
              className="
                text-[11px]
                uppercase
                tracking-[0.08em]
                font-semibold
              "
              style={{
                color: STATUS_COLORS[task.status],
              }}
            >
              {task.status.replaceAll("_", " ")}
            </span>
          </div>

          <h2
            className="
              mt-3

              text-[26px]
              leading-[1.2]

              font-semibold

              text-[#F5F3EF]
            "
          >
            {task.title}
          </h2>
          {task.projectId?.title && (
            <div
              className="
      mt-4
      inline-flex items-center
      gap-2
      px-4 py-2
      rounded-full
      bg-[rgba(109,178,248,0.10)]
      border border-[rgba(109,178,248,0.20)]
    "
            >
              <div className="w-[6px] h-[6px] rounded-full bg-[#6DB2F8]" />

              <span className="text-[12px] text-[#B7DCFF] font-medium">
                {task.projectId.title}
              </span>
            </div>
          )}

          <p className="text-[14px] text-[#8A847D] mt-3 leading-[1.7]">
            {task.description || "No description available for this task."}
          </p>
        </div>

        {/* ACTIONS */}

        <TaskActionButtons
          task={task}
          onSuccess={() => {
            router.refresh;
          }}
          role={role}
          setTab={setTab}
        />
      </div>

      {/* METRICS */}

      <div className="grid grid-cols-4 gap-4">
        {/* PRIORITY */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <Flag size={15} className="text-[#7D7871]" />

            <span className="text-[12px] text-[#7D7871] uppercase tracking-wide">
              Priority
            </span>
          </div>

          <div
            style={{
              background: priorityStyles.bg,
              borderColor: priorityStyles.border,
              color: priorityStyles.text,
            }}
            className="
              mt-4

              h-[34px]

              px-4

              rounded-full

              border

              inline-flex items-center

              text-[12px]
              font-semibold
            "
          >
            {task.priority}
          </div>
        </div>

        {/* DEADLINE */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <Clock3 size={15} className="text-[#7D7871]" />

            <span className="text-[12px] text-[#7D7871] uppercase tracking-wide">
              Deadline
            </span>
          </div>

          <h3 className="mt-4 text-[18px] font-semibold text-[#F5F3EF]">
            {task.deadline
              ? new Date(task.deadline).toLocaleDateString()
              : "No Deadline"}
          </h3>

          <p className="text-[12px] text-[#9A948C] mt-1">
            {task.remainingMinutes
              ? `${Math.floor(task.remainingMinutes / 1440)} days remaining`
              : "No active deadline"}
          </p>
        </div>

        {/* ESTIMATE */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <TimerReset size={15} className="text-[#7D7871]" />

            <span className="text-[12px] text-[#7D7871] uppercase tracking-wide">
              Estimated
            </span>
          </div>

          <h3 className="mt-4 text-[18px] font-semibold text-[#F5F3EF]">
            {task.expectedMinutes
              ? `${Math.round(task.expectedMinutes / 60)} hrs`
              : "Not Estimated"}
          </h3>

          <p className="text-[12px] text-[#9A948C] mt-1">
            Planned execution time
          </p>
        </div>

        {/* BLOCKERS */}

        <div
          className="
            rounded-[22px]

            border border-[#32322F]

            bg-[#262624]

            p-5
          "
        >
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-[#7D7871]" />

            <span className="text-[12px] text-[#7D7871] uppercase tracking-wide">
              Risk
            </span>
          </div>

          <h3
            className={`mt-4 text-[18px] font-semibold ${
              task.aiRiskFlag ? "text-[#F0B84A]" : "text-[#7EDBA8]"
            }`}
          >
            {task.aiRiskFlag ? "At Risk" : "Healthy"}
          </h3>

          <p className="text-[12px] text-[#9A948C] mt-1">
            {task.aiRiskFlag
              ? "AI detected execution risk"
              : "No execution risk detected"}
          </p>
        </div>
      </div>
      <div
        className="
    rounded-[22px]
    border border-[#32322F]
    bg-[#262624]
    p-5
  "
      >
        <span className="text-[12px] text-[#7D7871] uppercase">Progress</span>

        <h3 className="mt-4 text-[20px] font-semibold text-[#F5F3EF]">
          {task.progress}%
        </h3>

        <div className="mt-3 h-[8px] bg-[#32322F] rounded-full">
          <div
            className="h-full rounded-full bg-[#6DB2F8]"
            style={{
              width: `${task.progress}%`,
            }}
          />
        </div>
      </div>

      {/* EXECUTION */}

      <div
        className="
          rounded-[24px]

          border border-[#32322F]

          bg-[#262624]

          p-6
        "
      >
        <h3
          className="
            text-[18px]
            font-semibold
            text-[#F5F3EF]
          "
        >
          Execution Checklist
        </h3>

        <div className="mt-5 flex flex-col gap-4">
          {[
            "Create employee drawer layout",
            "Build responsive tabs",
            "Connect task row click",
            "Add proof submission flow",
            "Connect backend mutations",
          ].map((item, index) => (
            <div
              key={index}
              className="
                flex items-start gap-3
              "
            >
              <CheckCircle2
                size={18}
                className={index <= 2 ? "text-[#52C48A]" : "text-[#5F5B55]"}
              />

              <div>
                <p className="text-[14px] text-[#E7E2DA]">{item}</p>

                <p className="text-[12px] text-[#7D7871] mt-1">
                  Operational workflow step
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* RESOURCES */}

      <div
        className="
          rounded-[24px]

          border border-[#32322F]

          bg-[#262624]

          p-6
        "
      >
        <h3
          className="
            text-[18px]
            font-semibold
            text-[#F5F3EF]
          "
        >
          Resources & Context
        </h3>

        <div className="mt-5 flex flex-col gap-3">
          {[
            "Figma Design System",
            "Backend Task API",
            "Task Event Architecture",
            "Workforce UX Reference",
          ].map((item, index) => (
            <button
              key={index}
              className="
                h-[52px]

                px-5

                rounded-[18px]

                border border-[#343431]

                bg-[#2B2B28]

                hover:bg-[#31312E]

                transition-all

                flex items-center justify-between

                cursor-pointer
              "
            >
              <div className="flex items-center gap-3">
                <Link2 size={16} className="text-[#6DB2F8]" />

                <span className="text-[14px] text-[#E7E2DA]">{item}</span>
              </div>

              <span className="text-[12px] text-[#7D7871]">Open</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default EmployeeOverviewTab;
