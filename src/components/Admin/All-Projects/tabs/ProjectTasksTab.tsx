"use client";

import {
  CheckCircle2,
  Clock3,
  AlertTriangle,
  Layers3,
  ArrowUpRight,
  CircleDot,
} from "lucide-react";
import { useProjectTasks } from "../../../../hook/projects/useProjectTasks";

type Props = {
  projectId: string;
};

function ProjectTasksTab({ projectId }: Props) {
  const { data, loading, error } = useProjectTasks(projectId);
  const tasks = data?.tasks || [];

  const stats = data?.stats;
  function getStatusStyles(status: string) {
    switch (status) {
      case "IN_FOCUS":
        return {
          bg: "rgba(124,141,255,0.12)",
          border: "rgba(124,141,255,0.24)",
          text: "#AEB8FF",
        };

      case "BLOCKED":
        return {
          bg: "rgba(232,96,96,0.12)",
          border: "rgba(232,96,96,0.24)",
          text: "#F28B82",
        };

      case "REVIEW":
        return {
          bg: "rgba(232,160,48,0.12)",
          border: "rgba(232,160,48,0.24)",
          text: "#F0B84A",
        };

      default:
        return {
          bg: "rgba(82,196,138,0.12)",
          border: "rgba(82,196,138,0.24)",
          text: "#7EDBA8",
        };
    }
  }

  function getPriorityStyles(priority: string) {
    switch (priority) {
      case "CRITICAL":
        return "#F28B82";

      case "HIGH":
        return "#F0B84A";

      case "MEDIUM":
        return "#AEB8FF";

      default:
        return "#7EDBA8";
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {/* TOP EXECUTION STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* TOTAL */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Total Tasks</p>

            <Layers3 size={16} className="text-[#AEB8FF]" />
          </div>

          <h2
            className="
              text-[#F5F3EF]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.totalTasks ?? 0}
          </h2>
        </div>

        {/* RUNNING */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">In Execution</p>

            <ArrowUpRight size={16} className="text-[#AEB8FF]" />
          </div>

          <h2
            className="
              text-[#AEB8FF]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.inFocusTasks ?? 0}
          </h2>
        </div>

        {/* BLOCKED */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Blocked</p>

            <AlertTriangle size={16} className="text-[#F28B82]" />
          </div>

          <h2
            className="
              text-[#F28B82]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.blockedTasks ?? 0}
          </h2>
        </div>

        {/* COMPLETED */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Completed</p>

            <CheckCircle2 size={16} className="text-[#7EDBA8]" />
          </div>

          <h2
            className="
              text-[#7EDBA8]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.completedTasks ?? 0}
          </h2>
        </div>
      </div>

      {/* TASK LIST */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          overflow-hidden
        "
      >
        {/* HEADER */}

        <div
          className="
            h-[74px]

            px-6

            border-b border-[#2D2D2A]

            flex items-center justify-between
          "
        >
          <div>
            <h2
              className="
                text-[#F5F3EF]
                text-[20px]
                font-semibold
              "
            >
              Operational Tasks
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-1">
              Live execution tasks across all project units.
            </p>
          </div>
        </div>

        {/* ROWS */}

        <div className="p-4 flex flex-col gap-3">
          {tasks.map((task) => {
            const status = getStatusStyles(task.status);

            return (
              <div
                key={task.id}
                className="
                  rounded-[24px]

                  border border-[#2F2F2C]

                  bg-[#252522]

                  p-5

                  hover:bg-[#2B2B28]

                  transition-all

                  cursor-pointer
                "
              >
                <div className="flex items-start justify-between">
                  {/* LEFT */}

                  <div className="flex-1">
                    {/* TOP */}

                    <div className="flex items-center gap-3">
                      <CircleDot
                        size={14}
                        style={{
                          color: getPriorityStyles(task.priority),
                        }}
                      />

                      <h3
                        className="
                          text-[#F5F3EF]
                          text-[16px]
                          font-medium
                        "
                      >
                        {task.title}
                      </h3>
                    </div>

                    {/* META */}

                    <div className="flex items-center gap-6 mt-4">
                      {/* ASSIGNEE */}

                      <div>
                        <p className="text-[#5F5B55] text-[10px] uppercase">
                          Assignee
                        </p>

                        <h4 className="text-[#D6D0C8] text-[13px] mt-1">
                          {task.assignee}
                        </h4>
                      </div>

                      {/* TEAM */}

                      <div>
                        <p className="text-[#5F5B55] text-[10px] uppercase">
                          Team
                        </p>

                        <h4 className="text-[#D6D0C8] text-[13px] mt-1">
                          {task.team}
                        </h4>
                      </div>

                      {/* DEADLINE */}

                      <div>
                        <p className="text-[#5F5B55] text-[10px] uppercase">
                          Deadline
                        </p>

                        <div className="flex items-center gap-2 mt-1">
                          <Clock3 size={12} className="text-[#7D7871]" />

                          <h4 className="text-[#D6D0C8] text-[13px]">
                            {task.deadline}
                          </h4>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* RIGHT */}

                  <div className="flex items-center gap-3">
                    {/* PRIORITY */}

                    <div
                      className="
                        h-[30px]

                        px-3

                        rounded-full

                        border border-[#343431]

                        bg-[#2A2A27]

                        flex items-center justify-center
                      "
                    >
                      <span
                        style={{
                          color: getPriorityStyles(task.priority),
                        }}
                        className="
                          text-[11px]
                          font-medium
                        "
                      >
                        {task.priority}
                      </span>
                    </div>

                    {/* STATUS */}

                    <div
                      style={{
                        background: status.bg,
                        borderColor: status.border,
                      }}
                      className="
                        h-[32px]

                        px-3

                        rounded-full

                        border

                        flex items-center justify-center
                      "
                    >
                      <span
                        style={{
                          color: status.text,
                        }}
                        className="
                          text-[11px]
                          font-medium
                        "
                      >
                        {task.status}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ProjectTasksTab;
