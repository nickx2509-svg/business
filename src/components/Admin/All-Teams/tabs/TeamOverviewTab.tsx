"use client";

import { Users, CheckCircle2, AlertTriangle, Activity } from "lucide-react";
import { useTeamOverview } from "../../../../hook/useTeamOverview";

type Props = {
  team: any;
};

function TeamOverviewTab({ team }: Props) {
  const { overview, loading } = useTeamOverview(team?._id || "");
  if (loading) {
    return <div>Loading</div>;
  }
  return (
    <div className="flex flex-col gap-6">
      {/* TOP STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* MEMBERS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[13px]">Team Members</p>

            <Users size={16} className="text-[#B87B6A]" />
          </div>

          <h2
            className="
              text-[30px]
              font-semibold
              text-[#F5F3EF]

              mt-4
            "
          >
            {overview?.members ?? 0}
          </h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Active workforce inside team
          </p>
        </div>

        {/* TASKS */}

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

            <Activity size={16} className="text-[#B87B6A]" />
          </div>

          <h2
            className="
              text-[30px]
              font-semibold
              text-[#F5F3EF]

              mt-4
            "
          >
            {overview?.activeTasks ?? 0}
          </h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Operational workflows running
          </p>
        </div>

        {/* PRODUCTIVITY */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[13px]">Productivity</p>

            <CheckCircle2 size={16} className="text-[#7EDBA8]" />
          </div>

          <h2
            className="
              text-[30px]
              font-semibold
              text-[#F5F3EF]

              mt-4
            "
          >
            {overview?.productivity || "0"}%
          </h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Team operational efficiency
          </p>
        </div>

        {/* STATUS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#7D7871] text-[13px]">Team Health</p>

            <AlertTriangle size={16} className="text-[#D6B48A]" />
          </div>

          <h2
            className="
              text-[24px]
              font-semibold
              text-[#D6B48A]

              mt-5
            "
          >
            {overview?.status ?? "Healthy"}
          </h2>

          <p className="text-[#8A847D] text-[12px] mt-3">
            Current operational state
          </p>
        </div>
      </div>

      {/* TEAM DETAILS */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        {/* HEADER */}

        <div className="mb-8">
          <h2
            className="
              text-[22px]
              font-semibold
              text-[#F5F3EF]
            "
          >
            Team Intelligence
          </h2>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Real-time operational overview and team execution.
          </p>
        </div>

        {/* GRID */}

        <div className="grid grid-cols-2 gap-6">
          {/* LEFT */}

          <div className="flex flex-col gap-5">
            {/* MANAGER */}

            <div
              className="
                rounded-[22px]

                border border-[#2F2F2C]

                bg-[#252522]

                p-5
              "
            >
              <p className="text-[#7D7871] text-[11px] uppercase">
                Team Manager
              </p>

              <h3
                className="
                  text-[22px]
                  text-[#F5F3EF]
                  font-semibold

                  mt-3
                "
              >
                {overview?.manager}
              </h3>

              <p className="text-[#8A847D] text-[13px] mt-3">
                Responsible for operational execution and coordination.
              </p>
            </div>

            {/* DESCRIPTION */}

            <div
              className="
                rounded-[22px]

                border border-[#2F2F2C]

                bg-[#252522]

                p-5
              "
            >
              <p className="text-[#7D7871] text-[11px] uppercase">
                Department Purpose
              </p>

              <p
                className="
                  text-[#D7D2CB]
                  text-[14px]

                  leading-[1.8]

                  mt-4
                "
              >
                {overview?.description || "No Description"}
              </p>
            </div>
          </div>

          {/* RIGHT */}

          <div
            className="
              rounded-[22px]

              border border-[#2F2F2C]

              bg-[#252522]

              p-5
            "
          >
            <p className="text-[#7D7871] text-[11px] uppercase">
              Current Execution
            </p>

            <div className="mt-5 flex flex-col gap-4">
              {!overview?.recentTasks || overview.recentTasks.length === 0 ? (
                <div
                  className="
        rounded-[20px]

        border border-[#343431]

        bg-[#2A2A27]

        h-[140px]

        flex flex-col
        items-center
        justify-center

        text-center
      "
                >
                  <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                    No Active Execution
                  </h3>

                  <p className="text-[#7D7871] text-[12px] mt-3 max-w-[240px]">
                    No workflow tasks are currently assigned to this team.
                  </p>
                </div>
              ) : (
                overview.recentTasks.map((task: any) => (
                  <div
                    key={task._id}
                    className="
          rounded-[18px]

          border border-[#343431]

          bg-[#2A2A27]

          p-4
        "
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-[#F5F3EF] text-[14px] font-medium">
                        {task.title}
                      </h4>

                      <span
                        className={`
              text-[11px]

              ${
                task.status === "BLOCKED"
                  ? "text-[#F28B82]"
                  : task.status === "VERIFIED"
                    ? "text-[#7EDBA8]"
                    : task.status === "IN_FOCUS"
                      ? "text-[#B87B6A]"
                      : "text-[#D6B48A]"
              }
            `}
                      >
                        {task.status}
                      </span>
                    </div>

                    <p className="text-[#7D7871] text-[12px] mt-3">
                      {task.description || "No description available"}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeamOverviewTab;
