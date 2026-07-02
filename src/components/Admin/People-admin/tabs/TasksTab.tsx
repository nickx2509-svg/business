"use client";

import { Clock3, AlertTriangle, CheckCircle2, Flame } from "lucide-react";

type Props = {
  tasks: any[];
  stats: any;
};

function getStatusStyles(status: string) {
  switch (status) {
    case "IN_FOCUS":
      return {
        bg: "rgba(184,155,114,0.12)",
        text: "#D6B48A",
        border: "rgba(184,155,114,0.2)",
      };

    case "BLOCKED":
      return {
        bg: "rgba(232,96,96,0.12)",
        text: "#F28B82",
        border: "rgba(232,96,96,0.2)",
      };

    case "VERIFIED":
      return {
        bg: "rgba(82,196,138,0.12)",
        text: "#7EDBA8",
        border: "rgba(82,196,138,0.2)",
      };

    default:
      return {
        bg: "rgba(107,107,107,0.12)",
        text: "#C7C7C7",
        border: "rgba(107,107,107,0.2)",
      };
  }
}

function getPriorityStyles(priority: string) {
  switch (priority) {
    case "HIGH":
      return "#F28B82";

    case "MEDIUM":
      return "#E0B36D";

    default:
      return "#7EDBA8";
  }
}

function TasksTab({ tasks, stats }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* TOP STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* ACTIVE */}

        <div
          className="
            rounded-[24px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[13px]">Active Tasks</p>

            <Clock3 size={16} className="text-[#B89B72]" />
          </div>

          <h2 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">12</h2>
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
            <p className="text-[#7D7871] text-[13px]">Completed</p>

            <CheckCircle2 size={16} className="text-[#7EDBA8]" />
          </div>

          <h2 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">28</h2>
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
            <p className="text-[#7D7871] text-[13px]">Blocked</p>

            <AlertTriangle size={16} className="text-[#F28B82]" />
          </div>

          <h2 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">2</h2>
        </div>

        {/* FOCUS */}

        <div
          className="
            rounded-[24px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[13px]">Focus Hours</p>

            <Flame size={16} className="text-[#D6B48A]" />
          </div>

          <h2 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.todayFocusHours ?? 0}h
          </h2>
        </div>
      </div>

      {/* TASK LIST */}

      <div
        className="
          rounded-[28px]
          border border-[#343431]
          bg-[#1F1F1D]
          overflow-hidden
        "
      >
        {/* HEADER */}

        <div
          className="
            h-[64px]
            px-6

            border-b border-[#2D2D2A]

            flex items-center justify-between
          "
        >
          <div>
            <h2 className="text-[18px] text-[#F5F3EF] font-semibold">
              Operational Tasks
            </h2>

            <p className="text-[#7D7871] text-[12px] mt-1">
              Current assigned workflow execution
            </p>
          </div>
        </div>

        {/* ROWS */}

        <div className="p-4 flex flex-col gap-3">
          {tasks?.map((task) => {
            const statusStyles = getStatusStyles(task.status);

            return (
              <div
                key={task._id}
                className="
                  rounded-[22px]
                  border border-[#2C2C29]

                  bg-[#242422]

                  px-5
                  py-4

                  hover:bg-[#2A2A27]

                  transition-all
                "
              >
                <div className="flex items-start justify-between">
                  {/* LEFT */}

                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[15px] text-[#F5F3EF] font-medium">
                        {task.title}
                      </h3>

                      {/* PRIORITY */}

                      <div className="flex items-center gap-1">
                        <div
                          className="w-[7px] h-[7px] rounded-full"
                          style={{
                            background: getPriorityStyles(task.priority),
                          }}
                        />

                        <span
                          className="text-[11px]"
                          style={{
                            color: getPriorityStyles(task.priority),
                          }}
                        >
                          {task.priority}
                        </span>
                      </div>
                    </div>

                    {/* STATUS */}

                    <div className="flex items-center gap-3 mt-4">
                      <div
                        style={{
                          background: statusStyles.bg,
                          borderColor: statusStyles.border,
                        }}
                        className="
                          h-[28px]
                          px-3

                          rounded-full
                          border

                          flex items-center
                        "
                      >
                        <span
                          style={{
                            color: statusStyles.text,
                          }}
                          className="text-[11px] font-medium"
                        >
                          {task.status}
                        </span>
                      </div>

                      <p className="text-[#8A847D] text-[12px]">
                        Due{" "}
                        {task.deadline
                          ? new Date(task.deadline).toLocaleDateString()
                          : "No deadline"}{" "}
                      </p>

                      <p className="text-[#8A847D] text-[12px]">
                        {task.actualMinutes || 0} mins logged{" "}
                      </p>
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

export default TasksTab;
