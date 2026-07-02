"use client";

import { useProjectOverview } from "../../../../hook/projects/useProjectOverview";

type Props = {
  projectId: string;
};

function ProjectOverviewTab({ projectId }: Props) {
  const { data, loading, error } = useProjectOverview(projectId);

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div
        className="
          h-[400px]

          flex items-center justify-center

          text-[#A19B94]
        "
      >
        Loading overview...
      </div>
    );
  }

  // ==========================================
  // ERROR
  // ==========================================

  if (error || !data) {
    return (
      <div
        className="
          h-[400px]

          flex items-center justify-center

          text-red-400
        "
      >
        Failed to load project overview
      </div>
    );
  }

  // ==========================================
  // REAL API DATA
  // ==========================================

  const project = data.project;

  const stats = data.stats;

  const teams = data.teams || [];

  const activities = data.recentActivity || [];

  // ==========================================
  // TEMP MILESTONES
  // later connect real milestone model
  // ==========================================

  const milestones = [
    {
      title: "Platform Architecture",
      progress: 100,
      status: "COMPLETED",
    },

    {
      title: "Dashboard System",
      progress: 82,
      status: "IN_PROGRESS",
    },

    {
      title: "Task Engine",
      progress: 64,
      status: "IN_PROGRESS",
    },

    {
      title: "AI Analytics",
      progress: 18,
      status: "EARLY_STAGE",
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      {/* ========================================= */}
      {/* TOP EXECUTIVE GRID */}
      {/* ========================================= */}

      <div className="grid grid-cols-4 gap-4">
        {/* HEALTH */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Project Health</p>

          <h2
            className="
              text-[#7EDBA8]
              text-[28px]
              font-semibold

              mt-3
            "
          >
            {project.health || "HEALTHY"}
          </h2>
        </div>

        {/* PROGRESS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Overall Progress</p>

          <h2
            className="
              text-[#AEB8FF]
              text-[28px]
              font-semibold

              mt-3
            "
          >
            {project.progress || 0}%
          </h2>
        </div>

        {/* ACTIVE TASKS */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Active Execution</p>

          <h2
            className="
              text-[#F0B84A]
              text-[28px]
              font-semibold

              mt-3
            "
          >
            {stats?.inFocusTasks ?? 0} Running
          </h2>
        </div>

        {/* DEADLINE */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Deadline</p>

          <h2
            className="
              text-[#F5F3EF]
              text-[22px]
              font-semibold

              mt-3
            "
          >
            {project.dueDate || "No Deadline"}
          </h2>
        </div>
      </div>

      {/* ========================================= */}
      {/* EXECUTION STATUS */}
      {/* ========================================= */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <div className="flex items-center justify-between">
          <div>
            <h2
              className="
                text-[#F5F3EF]
                text-[20px]
                font-semibold
              "
            >
              Execution Status
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-2">
              Real-time operational execution across teams.
            </p>
          </div>
        </div>

        {/* STATS */}

        <div className="grid grid-cols-4 gap-4 mt-8">
          {/* IN FOCUS */}

          <div>
            <p className="text-[#6E6A64] text-[11px]">IN FOCUS</p>

            <h3 className="text-[#AEB8FF] text-[24px] font-semibold mt-2">
              {stats?.inFocusTasks ?? 0}
            </h3>
          </div>

          {/* BLOCKED */}

          <div>
            <p className="text-[#6E6A64] text-[11px]">BLOCKED</p>

            <h3 className="text-[#E8884A] text-[24px] font-semibold mt-2">
              {stats?.blockedTasks ?? 0}
            </h3>
          </div>

          {/* REVIEW */}

          <div>
            <p className="text-[#6E6A64] text-[11px]">REVIEW</p>

            <h3 className="text-[#F0B84A] text-[24px] font-semibold mt-2">
              {stats?.reviewTasks ?? 0}
            </h3>
          </div>

          {/* COMPLETED */}

          <div>
            <p className="text-[#6E6A64] text-[11px]">COMPLETED</p>

            <h3 className="text-[#7EDBA8] text-[24px] font-semibold mt-2">
              {stats?.completedTasks ?? 0}
            </h3>
          </div>
        </div>
      </div>

      {/* ========================================= */}
      {/* TEAMS */}
      {/* ========================================= */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <h2
          className="
            text-[#F5F3EF]
            text-[20px]
            font-semibold
          "
        >
          Operational Teams
        </h2>

        <div className="mt-6 flex flex-col gap-4">
          {teams.length === 0 && (
            <div
              className="
                h-[120px]

                rounded-[20px]

                border border-[#2E2E2B]

                bg-[#262623]

                flex items-center justify-center
              "
            >
              <p className="text-[#7D7871] text-[13px]">
                No teams connected yet
              </p>
            </div>
          )}

          {teams.map((team: any) => (
            <div
              key={team._id}
              className="
                rounded-[20px]

                border border-[#2E2E2B]

                bg-[#262623]

                p-4
              "
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                    {team.name}
                  </h3>

                  <p className="text-[#7D7871] text-[12px] mt-2">
                    {team.active} active workers • {team.blocked} blocked
                  </p>
                </div>

                <div className="text-right">
                  <h3 className="text-[#AEB8FF] text-[20px] font-semibold">
                    {team.progress}%
                  </h3>

                  <p className="text-[#7D7871] text-[11px] mt-1">
                    execution complete
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================= */}
      {/* MILESTONES */}
      {/* ========================================= */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <h2
          className="
            text-[#F5F3EF]
            text-[20px]
            font-semibold
          "
        >
          Strategic Milestones
        </h2>

        <div className="mt-6 flex flex-col gap-4">
          {milestones.map((item) => (
            <div
              key={item.title}
              className="
                rounded-[20px]

                border border-[#2F2F2C]

                bg-[#252522]

                p-4
              "
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-[#F5F3EF] text-[15px] font-medium">
                    {item.title}
                  </h3>

                  <p className="text-[#7D7871] text-[12px] mt-2">
                    {item.status}
                  </p>
                </div>

                <div className="text-right">
                  <h3 className="text-[#AEB8FF] text-[20px] font-semibold">
                    {item.progress}%
                  </h3>
                </div>
              </div>

              {/* BAR */}

              <div
                className="
                  h-[8px]

                  rounded-full

                  bg-[#2A2A27]

                  overflow-hidden

                  mt-4
                "
              >
                <div
                  style={{
                    width: `${item.progress}%`,
                  }}
                  className="
                    h-full

                    rounded-full

                    bg-[#7C8DFF]
                  "
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================= */}
      {/* ACTIVITY */}
      {/* ========================================= */}

      <div
        className="
          rounded-[28px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        <h2
          className="
            text-[#F5F3EF]
            text-[20px]
            font-semibold
          "
        >
          Recent Critical Activity
        </h2>

        <div className="mt-6 flex flex-col gap-3">
          {activities.length === 0 && (
            <div
              className="
                h-[100px]

                rounded-[18px]

                border border-[#2E2E2B]

                bg-[#262623]

                flex items-center justify-center
              "
            >
              <p className="text-[#7D7871] text-[13px]">No recent activity</p>
            </div>
          )}

          {activities.map((item: any) => (
            <div
              key={item._id}
              className="
                min-h-[52px]

                rounded-[18px]

                border border-[#2E2E2B]

                bg-[#262623]

                px-4
                py-3

                flex items-center
              "
            >
              <p className="text-[#D2CCC5] text-[13px]">
                {item?.message ?? "No Message"}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default ProjectOverviewTab;
