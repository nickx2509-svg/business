"use client";

import { CheckCircle2, Clock3, AlertTriangle, Activity } from "lucide-react";

import { useTeamTasks } from "../../../../hook/useTeamTasks";

type Props = {
  team: any;
};

function TeamTasksTab({ team }: Props) {
  const { data, loading } = useTeamTasks(team?._id || "");

  const tasks = data?.tasks || [];

  // LOADING

  if (loading) {
    return (
      <div
        className="
          h-[400px]

          flex
          items-center
          justify-center

          text-[#7D7871]
        "
      >
        Loading workflows...
      </div>
    );
  }

  function getStatusStyles(status: string) {
    switch (status) {
      case "IN_FOCUS":
        return {
          bg: "rgba(184,123,106,0.12)",
          border: "rgba(184,123,106,0.2)",
          text: "#D9A392",
        };

      case "VERIFIED":
      case "CLOSED":
        return {
          bg: "rgba(82,196,138,0.12)",
          border: "rgba(82,196,138,0.2)",
          text: "#7EDBA8",
        };

      case "BLOCKED":
        return {
          bg: "rgba(232,96,96,0.12)",
          border: "rgba(232,96,96,0.2)",
          text: "#F28B82",
        };

      default:
        return {
          bg: "rgba(120,120,120,0.12)",
          border: "rgba(120,120,120,0.2)",
          text: "#C7C7C7",
        };
    }
  }

  function getPriorityColor(priority: string) {
    switch (priority) {
      case "URGENT":
        return "#F28B82";

      case "HIGH":
        return "#D9A392";

      case "MEDIUM":
        return "#D6B48A";

      default:
        return "#7EDBA8";
    }
  }

  function formatDueDate(date: string) {
    if (!date) return "No deadline";

    return new Date(date).toLocaleDateString();
  }

  return (
    <div className="flex flex-col gap-6">
      {/* TOP */}

      <div>
        <h2
          className="
            text-[22px]
            font-semibold
            text-[#F5F3EF]
          "
        >
          Team Workflows
        </h2>

        <p className="text-[#7D7871] text-[13px] mt-2">
          Team operational tasks and execution pipeline.
        </p>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* ACTIVE */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Active Tasks</p>

            <Activity size={16} className="text-[#B87B6A]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {data?.stats?.active || 0}
          </h3>
        </div>

        {/* VERIFIED */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Verified</p>

            <CheckCircle2 size={16} className="text-[#7EDBA8]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {data?.stats?.verified || 0}
          </h3>
        </div>

        {/* BLOCKED */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Blocked</p>

            <AlertTriangle size={16} className="text-[#F28B82]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {data?.stats?.blocked || 0}
          </h3>
        </div>

        {/* IN FOCUS */}

        <div
          className="
            rounded-[22px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[12px]">Focus Running</p>

            <Clock3 size={16} className="text-[#D6B48A]" />
          </div>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {data?.stats?.inFocus || 0}
          </h3>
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
            h-[68px]
            px-6
            border-b border-[#2D2D2A]
            flex items-center justify-between
          "
        >
          <div>
            <h3 className="text-[#F5F3EF] text-[18px] font-semibold">
              Operational Execution
            </h3>

            <p className="text-[#7D7871] text-[12px] mt-1">
              Current assigned team workflows.
            </p>
          </div>
        </div>

        {/* EMPTY */}

        {tasks.length === 0 && (
          <div
            className="
              h-[260px]

              flex
              flex-col
              items-center
              justify-center

              text-center
            "
          >
            <div
              className="
                w-[72px]
                h-[72px]

                rounded-full

                bg-[#2A2A27]

                flex
                items-center
                justify-center
              "
            >
              <Activity size={28} className="text-[#B87B6A]" />
            </div>

            <h3 className="text-[#F5F3EF] text-[18px] font-medium mt-6">
              No Tasks Found
            </h3>

            <p className="text-[#7D7871] text-[13px] mt-3 max-w-[260px]">
              This team currently has no assigned workflows.
            </p>
          </div>
        )}

        {/* ROWS */}

        {tasks.length > 0 && (
          <div className="p-4 flex flex-col gap-3">
            {tasks.map((task: any) => {
              const status = getStatusStyles(task.status);

              return (
                <div
                  key={task._id}
                  className="
                    rounded-[22px]

                    border border-[#2F2F2C]

                    bg-[#252522]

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
                        <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                          {task.title}
                        </h3>

                        <div className="flex items-center gap-1">
                          <div
                            className="w-[7px] h-[7px] rounded-full"
                            style={{
                              background: getPriorityColor(task.priority),
                            }}
                          />

                          <span
                            className="text-[11px]"
                            style={{
                              color: getPriorityColor(task.priority),
                            }}
                          >
                            {task.priority}
                          </span>
                        </div>
                      </div>

                      {/* META */}

                      <div className="flex items-center gap-3 mt-4 flex-wrap">
                        <div
                          style={{
                            background: status.bg,
                            borderColor: status.border,
                          }}
                          className="
                            h-[30px]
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
                            className="text-[11px] font-medium"
                          >
                            {task.status}
                          </span>
                        </div>

                        <p className="text-[#7D7871] text-[12px]">
                          Assigned to {task.assignedTo}
                        </p>

                        <p className="text-[#7D7871] text-[12px]">
                          Due {formatDueDate(task.due)}
                        </p>
                      </div>
                    </div>

                    {/* RIGHT */}

                    <div className="w-[170px]">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[#7D7871] text-[11px]">
                          Progress
                        </span>

                        <span className="text-[#F5F3EF] text-[11px]">
                          {task.progress}%
                        </span>
                      </div>

                      <div
                        className="
                          h-[8px]
                          rounded-full
                          bg-[#2D2D2A]
                          overflow-hidden
                        "
                      >
                        <div
                          className="
                            h-full
                            rounded-full
                            bg-[#B87B6A]
                          "
                          style={{
                            width: `${task.progress}%`,
                          }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default TeamTasksTab;
