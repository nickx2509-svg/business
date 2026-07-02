"use client";

import { Clock3, MoreHorizontal } from "lucide-react";

type Props = {
  task: any;
  role: string;
  onOpen: (taskId: string) => void;
};

const STATUS_COLORS: Record<string, string> = {
  IN_FOCUS: "#9B80E8",
  QUEUED: "#8A8780",
  COMMITTED: "#D4A85A",
  PROOF_SUBMITTED: "#E8884A",
  BLOCKED: "#E8A030",
  VERIFIED: "#52C48A",
  REJECTED: "#E86060",
  CLOSED: "#5F5B55",
};

function getPriorityStyles(priority: string) {
  switch (priority) {
    case "HIGH":
      return {
        bg: "rgba(232,96,96,0.12)",
        border: "rgba(232,96,96,0.18)",
        text: "#E86060",
      };

    case "MEDIUM":
      return {
        bg: "rgba(232,160,48,0.12)",
        border: "rgba(232,160,48,0.18)",
        text: "#E8A030",
      };

    default:
      return {
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.18)",
        text: "#52C48A",
      };
  }
}

function ManagerTaskRow({ task, onOpen }: Props) {
  const priorityStyles = getPriorityStyles(task.priority);

  return (
    <div
      onClick={() => onOpen(task._id)}
      className="
        group
        w-full

        min-h-[120px]

        px-6
        py-5

        rounded-[20px]

        border border-[#2A2A27]

        bg-[#1B1B19]

        hover:bg-[#20201D]
        hover:border-[#3B3B36]

        transition-all

        flex items-center justify-between

        cursor-pointer
      "
    >
      {/* LEFT */}

      <div className="flex items-center gap-5 min-w-0 flex-1">
        <div
          className="w-[10px] h-[10px] rounded-full flex-shrink-0"
          style={{
            background: STATUS_COLORS[task.status],
            boxShadow: `0 0 12px ${STATUS_COLORS[task.status]}`,
          }}
        />

        <div className="min-w-0">
          <h3
            className="
              text-[15px]
              font-semibold
              text-[#F5F3EF]
              truncate
            "
          >
            {task.title}
          </h3>

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            <span className="text-[12px] text-[#A19B92]">
              {task.projectId?.title || "No Project"}
            </span>

            <div className="w-[4px] h-[4px] rounded-full bg-[#504E4A]" />

            <span className="text-[12px] text-[#7E7972]">
              {task.unit || "No Unit"}
            </span>

            <div className="w-[4px] h-[4px] rounded-full bg-[#504E4A]" />

            <span className="text-[12px] text-[#6DB2F8]">
              {task.assignedToUserId?.name || "Unassigned"}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <div
              className="
                px-3
                h-[26px]

                rounded-full

                flex items-center

                text-[10px]
                font-semibold

                bg-[rgba(232,136,74,0.10)]
                border border-[rgba(232,136,74,0.20)]

                text-[#F0B084]
              "
            >
              {task.status.replaceAll("_", " ")}
            </div>

            <div
              className="
                px-3
                h-[26px]

                rounded-full

                border

                flex items-center

                text-[10px]
                font-semibold
              "
              style={{
                background: priorityStyles.bg,
                borderColor: priorityStyles.border,
                color: priorityStyles.text,
              }}
            >
              {task.priority}
            </div>
          </div>
        </div>
      </div>

      {/* PROGRESS */}

      <div className="w-[300px] px-8">
        <div className="flex justify-between mb-2">
          <span className="text-[11px] text-[#7D7871]">Progress</span>

          <span className="text-[11px] text-[#B7B1AA]">
            {task.completionPercentage || 0}%
          </span>
        </div>

        <div className="h-[8px] rounded-full bg-[#32322F] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#6DB2F8]"
            style={{
              width: `${task.completionPercentage || 0}%`,
            }}
          />
        </div>
      </div>

      {/* RIGHT */}

      <div className="flex items-center gap-3 flex-shrink-0">
        {/* HOURS */}

        <div
          className="
            px-3

            h-[28px]

            rounded-full

            bg-[rgba(155,128,232,0.10)]
            border border-[rgba(155,128,232,0.18)]

            flex items-center

            text-[11px]
            font-medium

            text-[#C5B0FF]
          "
        >
          {Math.round((task.expectedMinutes || 0) / 60)}h
        </div>

        {/* DEADLINE */}

        <div className="flex items-center gap-1 text-[#6A655F]">
          <Clock3 size={13} />

          <span className="text-[12px] font-medium">
            {task.deadline
              ? new Date(task.deadline).toLocaleDateString()
              : "No Deadline"}
          </span>
        </div>

        {/* REVIEW BUTTON */}

        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="
            h-[34px]

            px-4

            rounded-[10px]

            bg-[rgba(232,136,74,0.10)]
            border border-[rgba(232,136,74,0.20)]

            text-[#F0B084]
            text-[11px]
            font-medium

            hover:bg-[rgba(232,136,74,0.15)]

            transition-all
          "
        >
          Review
        </button>

        {/* MENU */}

        <button
          onClick={(e) => {
            e.stopPropagation();
          }}
          className="
            w-[36px]
            h-[36px]

            rounded-[12px]

            bg-[#252522]

            border border-[#343431]

            flex items-center justify-center

            text-[#8A847D]

            hover:text-[#F5F3EF]
          "
        >
          <MoreHorizontal size={15} />
        </button>
      </div>
    </div>
  );
}

export default ManagerTaskRow;
