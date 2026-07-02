"use client";

import { Users, AlertTriangle, Activity, CheckCircle2 } from "lucide-react";

import { motion } from "framer-motion";

import { useProjectTeams } from "../../../../hook/projects/useProjectTeams";

type Props = {
  projectId: string;
};

function ProjectTeamsTab({ projectId }: Props) {
  const { data, loading, error } = useProjectTeams(projectId);

  const teams = data?.teams || [];

  const stats = data?.stats;

  // =========================================
  // HEALTH STYLES
  // =========================================

  function getHealthStyles(status: string) {
    switch (status) {
      case "Healthy":
        return {
          bg: "rgba(82,196,138,0.12)",
          border: "rgba(82,196,138,0.24)",
          text: "#7EDBA8",
        };

      default:
        return {
          bg: "rgba(232,160,48,0.12)",
          border: "rgba(232,160,48,0.24)",
          text: "#F0B84A",
        };
    }
  }

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div
        className="
          h-[420px]

          rounded-[32px]

          border border-[#343431]

          bg-[#1F1F1D]

          flex flex-col
          items-center
          justify-center
        "
      >
        <div
          className="
            w-10
            h-10

            rounded-full

            border-2
            border-[#343431]
            border-t-[#AEB8FF]

            animate-spin
          "
        />

        <p
          className="
            text-[#A19B94]
            text-[14px]

            mt-5
          "
        >
          Loading operational teams...
        </p>
      </div>
    );
  }

  // =========================================
  // ERROR
  // =========================================

  if (error) {
    return (
      <div
        className="
          h-[420px]

          rounded-[32px]

          border border-[rgba(232,96,96,0.20)]

          bg-[rgba(232,96,96,0.06)]

          flex flex-col
          items-center
          justify-center

          px-6
          text-center
        "
      >
        <div
          className="
            w-[72px]
            h-[72px]

            rounded-[24px]

            bg-[rgba(232,96,96,0.10)]

            border border-[rgba(232,96,96,0.16)]

            flex items-center justify-center
          "
        >
          <AlertTriangle size={30} className="text-[#F28B82]" />
        </div>

        <h2
          className="
            text-[#F5F3EF]
            text-[22px]
            font-semibold

            mt-6
          "
        >
          Failed To Load Teams
        </h2>

        <p
          className="
            text-[#B1AAA2]
            text-[13px]

            mt-3

            max-w-[380px]
            leading-[1.7]
          "
        >
          Something went wrong while loading operational team data for this
          project.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ========================================= */}
      {/* TOP METRICS */}
      {/* ========================================= */}

      <div className="grid grid-cols-4 gap-4">
        {/* TOTAL TEAMS */}

        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Teams Involved</p>

            <Users size={16} className="text-[#AEB8FF]" />
          </div>

          <h2
            className="
              text-[#F5F3EF]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.totalTeams ?? 0}
          </h2>
        </motion.div>

        {/* ACTIVE WORKERS */}

        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.05,
          }}
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Active Workers</p>

            <Activity size={16} className="text-[#7EDBA8]" />
          </div>

          <h2
            className="
              text-[#7EDBA8]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.activeWorkers ?? 0}
          </h2>
        </motion.div>

        {/* BLOCKED */}

        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.1,
          }}
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Blocked Tasks</p>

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
        </motion.div>

        {/* COMPLETED */}

        <motion.div
          initial={{
            opacity: 0,
            y: 14,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            delay: 0.15,
          }}
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <div className="flex items-center justify-between">
            <p className="text-[#6E6A64] text-[12px]">Completed Tasks</p>

            <CheckCircle2 size={16} className="text-[#AEB8FF]" />
          </div>

          <h2
            className="
              text-[#AEB8FF]
              text-[30px]
              font-semibold

              mt-4
            "
          >
            {stats?.completedTasks ?? 0}
          </h2>
        </motion.div>
      </div>

      {/* ========================================= */}
      {/* TEAM EXECUTION */}
      {/* ========================================= */}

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
              Operational Teams
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-1">
              Teams responsible for project execution.
            </p>
          </div>
        </div>

        {/* ========================================= */}
        {/* EMPTY STATE */}
        {/* ========================================= */}

        {teams.length === 0 && (
          <div
            className="
              h-[360px]

              flex flex-col
              items-center
              justify-center

              px-6
              text-center
            "
          >
            <div
              className="
                w-[84px]
                h-[84px]

                rounded-[28px]

                bg-[rgba(124,141,255,0.08)]

                border border-[rgba(124,141,255,0.14)]

                flex items-center justify-center
              "
            >
              <Users size={34} className="text-[#AEB8FF]" />
            </div>

            <h2
              className="
                text-[#F5F3EF]
                text-[24px]
                font-semibold

                mt-7
              "
            >
              No Teams Connected
            </h2>

            <p
              className="
                text-[#7D7871]
                text-[13px]

                mt-3

                max-w-[420px]
                leading-[1.8]
              "
            >
              This project does not have any operational teams connected yet.
              Team execution analytics and workforce tracking will appear here
              once teams are linked to the project.
            </p>
          </div>
        )}

        {/* ========================================= */}
        {/* TEAM ROWS */}
        {/* ========================================= */}

        {teams.length > 0 && (
          <div className="p-4 flex flex-col gap-4">
            {teams.map((team: any, index: number) => {
              const health = getHealthStyles(team.health);

              return (
                <motion.div
                  key={team._id}
                  initial={{
                    opacity: 0,
                    y: 12,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  transition={{
                    delay: index * 0.04,
                  }}
                  className="
                      rounded-[24px]

                      border border-[#2F2F2C]

                      bg-[#252522]

                      p-5

                      hover:bg-[#2B2B28]

                      transition-all
                    "
                >
                  {/* TOP */}

                  <div className="flex items-start justify-between">
                    {/* LEFT */}

                    <div>
                      <div className="flex items-center gap-3">
                        <h2
                          className="
                              text-[#F5F3EF]
                              text-[18px]
                              font-semibold
                            "
                        >
                          {team.name}
                        </h2>

                        <div
                          style={{
                            background: health.bg,

                            borderColor: health.border,
                          }}
                          className="
                              h-[28px]

                              px-3

                              rounded-full

                              border

                              flex items-center justify-center
                            "
                        >
                          <span
                            style={{
                              color: health.text,
                            }}
                            className="
                                text-[11px]
                                font-medium
                              "
                          >
                            {team.health}
                          </span>
                        </div>
                      </div>

                      <p className="text-[#7D7871] text-[13px] mt-3">
                        Team Lead: {team.lead}
                      </p>
                    </div>

                    {/* RIGHT */}

                    <div className="text-right">
                      <p className="text-[#6E6A64] text-[11px] uppercase">
                        Execution Progress
                      </p>

                      <h2
                        className="
                            text-[#AEB8FF]
                            text-[28px]
                            font-semibold

                            mt-2
                          "
                      >
                        {team.progress}%
                      </h2>
                    </div>
                  </div>

                  {/* STATS */}

                  <div className="grid grid-cols-4 gap-4 mt-8">
                    <div>
                      <p className="text-[#5F5B55] text-[11px] uppercase">
                        Active Workers
                      </p>

                      <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-2">
                        {team.activeWorkers}
                      </h3>
                    </div>

                    <div>
                      <p className="text-[#5F5B55] text-[11px] uppercase">
                        Active Tasks
                      </p>

                      <h3 className="text-[#AEB8FF] text-[18px] font-semibold mt-2">
                        {team.activeTasks}
                      </h3>
                    </div>

                    <div>
                      <p className="text-[#5F5B55] text-[11px] uppercase">
                        Blocked
                      </p>

                      <h3 className="text-[#F28B82] text-[18px] font-semibold mt-2">
                        {team.blockedTasks}
                      </h3>
                    </div>

                    <div>
                      <p className="text-[#5F5B55] text-[11px] uppercase">
                        Completed
                      </p>

                      <h3 className="text-[#7EDBA8] text-[18px] font-semibold mt-2">
                        {team.completedTasks}
                      </h3>
                    </div>
                  </div>

                  {/* PROGRESS BAR */}

                  <div className="mt-6">
                    <div
                      className="
                          h-[8px]

                          rounded-full

                          bg-[#2A2A27]

                          overflow-hidden
                        "
                    >
                      <div
                        style={{
                          width: `${team.progress}%`,
                        }}
                        className="
                            h-full

                            rounded-full

                            bg-[#7C8DFF]
                          "
                      />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectTeamsTab;
