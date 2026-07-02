"use client";

import { Clock3, Flag, TimerReset, User } from "lucide-react";

import TaskActions from "./TaskActions";
import TaskActionButtons from "../../task/TaskActionButtons";

type Props = {
  task?: any;
  refetch: () => void;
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

function AdminTaskOverview({ task, refetch }: Props) {
  if (!task) return null;

  const priorityStyles = getPriorityStyles(task.priority);

  return (
    <div className="space-y-6">
      {/* HERO */}

      <div
        className="
          w-full
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          px-6
          py-5
        "
      >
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
            {task.status?.replaceAll("_", " ")}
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
              inline-flex
              items-center
              gap-2
              px-4
              py-2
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

        <p className="text-[14px] text-[#8A847D] mt-4 leading-[1.7]">
          {task.description || "No description available for this task."}
        </p>

        {task.assignedToUserId && (
          <div className="mt-6">
            <TaskActionButtons task={task} />
          </div>
        )}
      </div>

      {/* METRICS */}

      <div className="grid grid-cols-2 gap-4">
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
              inline-flex
              items-center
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
        </div>

        {/* ASSIGNEE */}

        <div
          className="
            rounded-[22px]
            border border-[#32322F]
            bg-[#262624]
            p-5
          "
        >
          <div className="flex items-center gap-2">
            <User size={15} className="text-[#7D7871]" />

            <span className="text-[12px] text-[#7D7871] uppercase tracking-wide">
              Assignee
            </span>
          </div>

          <h3 className="mt-4 text-[18px] font-semibold text-[#F5F3EF]">
            {task.assignedToUserId?.name || "Unassigned"}
          </h3>
        </div>
      </div>

      {/* PROGRESS */}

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
          {task.progress || 0}%
        </h3>

        <div className="mt-3 h-[8px] bg-[#32322F] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-[#6DB2F8]"
            style={{
              width: `${task.progress || 0}%`,
            }}
          />
        </div>
      </div>

      {/* DESCRIPTION */}

      <div
        className="
          rounded-[24px]
          border border-[#32322F]
          bg-[#262624]
          p-6
        "
      >
        <h3 className="text-[18px] font-semibold text-[#F5F3EF]">
          Description
        </h3>

        <p className="mt-4 text-[14px] leading-[1.8] text-[#C5C0BA]">
          {task.description || "No description provided."}
        </p>
      </div>
    </div>
  );
}

export default AdminTaskOverview;
