"use client";

import {
  Activity,
  CheckCircle2,
  AlertTriangle,
  Clock3,
  ArrowUpRight,
  CircleDot,
} from "lucide-react";

import { useProjectActivity } from "../../../../hook/projects/useProjectActivity";

type Props = {
  projectId: string;
};

function ProjectActivityTab({ projectId }: Props) {
  const { data, loading, error } = useProjectActivity(projectId);

  const activities = data?.activities || [];

  const stats = data?.stats;

  const intelligence = data?.intelligence;

  // =========================================
  // ACTIVITY STYLE
  // =========================================

  function getActivityStyles(type: string) {
    switch (type) {
      case "TASK_COMPLETED":
        return {
          color: "#7EDBA8",

          bg: "rgba(82,196,138,0.12)",

          border: "rgba(82,196,138,0.22)",

          icon: CheckCircle2,
        };

      case "TASK_STARTED":
      case "TASK_IN_FOCUS":
        return {
          color: "#AEB8FF",

          bg: "rgba(124,141,255,0.12)",

          border: "rgba(124,141,255,0.22)",

          icon: Activity,
        };

      case "TASK_BLOCKED":
        return {
          color: "#F28B82",

          bg: "rgba(232,96,96,0.12)",

          border: "rgba(232,96,96,0.22)",

          icon: AlertTriangle,
        };

      case "TASK_DEADLINE_UPDATED":
        return {
          color: "#F0B84A",

          bg: "rgba(232,160,48,0.12)",

          border: "rgba(232,160,48,0.22)",

          icon: Clock3,
        };

      default:
        return {
          color: "#6DB2F8",

          bg: "rgba(107,178,248,0.12)",

          border: "rgba(107,178,248,0.22)",

          icon: ArrowUpRight,
        };
    }
  }

  // =========================================
  // TIME FORMAT
  // =========================================

  function formatTime(date: string) {
    return new Date(date).toLocaleString();
  }

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div
        className="
          h-[420px]

          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          flex items-center justify-center
        "
      >
        <div className="flex flex-col items-center">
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

          <p className="text-[#7D7871] text-[14px] mt-4">Loading activity...</p>
        </div>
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

          rounded-[30px]

          border border-[rgba(232,96,96,0.18)]

          bg-[rgba(232,96,96,0.05)]

          flex items-center justify-center
        "
      >
        <div className="text-center">
          <AlertTriangle size={34} className="text-[#F28B82] mx-auto" />

          <h2
            className="
              text-[#F5F3EF]

              text-[18px]

              font-semibold

              mt-4
            "
          >
            Failed to load activity
          </h2>

          <p
            className="
              text-[#A19B94]

              text-[13px]

              mt-2
            "
          >
            {error}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* ========================================= */}
      {/* TOP STATS */}
      {/* ========================================= */}

      <div className="grid grid-cols-4 gap-4">
        {/* TODAY */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Today Activities</p>

          <h2
            className="
              text-[#F5F3EF]

              text-[30px]

              font-semibold

              mt-4
            "
          >
            {stats?.todayActivities ?? 0}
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
          <p className="text-[#6E6A64] text-[12px]">Completed Today</p>

          <h2
            className="
              text-[#7EDBA8]

              text-[30px]

              font-semibold

              mt-4
            "
          >
            {stats?.completedToday ?? 0}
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
          <p className="text-[#6E6A64] text-[12px]">Blocked Events</p>

          <h2
            className="
              text-[#F28B82]

              text-[30px]

              font-semibold

              mt-4
            "
          >
            {stats?.blockedEvents ?? 0}
          </h2>
        </div>

        {/* ACTIVE */}

        <div
          className="
            rounded-[24px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#6E6A64] text-[12px]">Active Workers</p>

          <h2
            className="
              text-[#AEB8FF]

              text-[30px]

              font-semibold

              mt-4
            "
          >
            {stats?.activeWorkers ?? 0}
          </h2>
        </div>
      </div>

      {/* ========================================= */}
      {/* ACTIVITY FEED */}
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
              Live Execution Activity
            </h2>

            <p className="text-[#7D7871] text-[13px] mt-1">
              Real-time operational events happening across this project.
            </p>
          </div>
        </div>

        {/* EMPTY STATE */}

        {activities.length === 0 && (
          <div
            className="
              h-[320px]

              flex flex-col items-center justify-center

              px-6
            "
          >
            <div
              className="
                w-[72px]
                h-[72px]

                rounded-[24px]

                border border-[#343431]

                bg-[#252522]

                flex items-center justify-center
              "
            >
              <CircleDot size={28} className="text-[#7D7871]" />
            </div>

            <h2
              className="
                text-[#F5F3EF]

                text-[20px]

                font-semibold

                mt-6
              "
            >
              No activity yet
            </h2>

            <p
              className="
                text-[#7D7871]

                text-[13px]

                mt-3

                text-center

                max-w-[340px]
              "
            >
              Once team members start tasks, complete work, block tasks, or
              update execution states, live activity will appear here.
            </p>
          </div>
        )}

        {/* ACTIVITY LIST */}

        {activities.length > 0 && (
          <div className="p-4 flex flex-col gap-4">
            {activities.map((activity: any) => {
              const styles = getActivityStyles(activity.type);

              const Icon = styles.icon;

              return (
                <div
                  key={activity._id}
                  className="
                    rounded-[24px]

                    border border-[#2F2F2C]

                    bg-[#252522]

                    p-5

                    hover:bg-[#2B2B28]

                    transition-all
                  "
                >
                  <div className="flex items-start justify-between">
                    {/* LEFT */}

                    <div className="flex items-start gap-4">
                      {/* ICON */}

                      <div
                        style={{
                          background: styles.bg,

                          borderColor: styles.border,
                        }}
                        className="
                          w-[50px]
                          h-[50px]

                          rounded-[18px]

                          border

                          flex items-center justify-center

                          flex-shrink-0
                        "
                      >
                        <Icon
                          size={20}
                          style={{
                            color: styles.color,
                          }}
                        />
                      </div>

                      {/* CONTENT */}

                      <div>
                        {/* TYPE */}

                        <div
                          style={{
                            background: styles.bg,

                            borderColor: styles.border,
                          }}
                          className="
                            h-[28px]

                            px-3

                            rounded-full

                            border

                            inline-flex items-center justify-center
                          "
                        >
                          <span
                            style={{
                              color: styles.color,
                            }}
                            className="
                              text-[11px]

                              font-medium
                            "
                          >
                            {activity.type}
                          </span>
                        </div>

                        {/* TITLE */}

                        {/* TASK TITLE */}

                        <h3
                          className="
    text-[#F5F3EF]

    text-[17px]

    font-semibold

    mt-4
  "
                        >
                          {activity.taskTitle}
                        </h3>

                        {/* EVENT MESSAGE */}

                        <p
                          className="
    text-[#A19B94]

    text-[13px]

    mt-2
  "
                        >
                          {activity.eventMessage}
                        </p>

                        {/* STATUS BADGE */}

                        <div
                          className="
    mt-4

    inline-flex items-center gap-2

    h-[30px]

    px-3

    rounded-full

    border border-[#343431]

    bg-[#2A2A27]
  "
                        >
                          <div
                            className="
      w-[6px]
      h-[6px]

      rounded-full

      bg-[#AEB8FF]
    "
                          />

                          <span
                            className="
      text-[#D6D0C8]

      text-[11px]

      font-medium
    "
                          >
                            {activity.taskStatus}
                          </span>
                        </div>

                        {/* META */}

                        <div className="flex items-center gap-3 mt-3">
                          <p className="text-[#A19B94] text-[13px]">
                            {activity.user}
                          </p>

                          <div className="w-[4px] h-[4px] rounded-full bg-[#4A4742]" />

                          <p className="text-[#7D7871] text-[13px]">
                            {activity.team}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* TIME */}

                    <div className="text-right">
                      <p className="text-[#5F5B55] text-[11px] uppercase">
                        Activity Time
                      </p>

                      <h3 className="text-[#F5F3EF] text-[14px] font-medium mt-2">
                        {formatTime(activity.createdAt)}
                      </h3>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ========================================= */}
      {/* INTELLIGENCE */}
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

            text-[18px]

            font-semibold
          "
        >
          Operational Intelligence
        </h2>

        <div className="grid grid-cols-3 gap-5 mt-6">
          {/* ACTIVE TEAM */}

          <div>
            <p className="text-[#6E6A64] text-[11px] uppercase">
              Most Active Team
            </p>

            <h3 className="text-[#AEB8FF] text-[18px] font-semibold mt-2">
              {intelligence?.mostActiveTeam || "No Data"}
            </h3>
          </div>

          {/* DELAY */}

          <div>
            <p className="text-[#6E6A64] text-[11px] uppercase">Most Delays</p>

            <h3 className="text-[#F28B82] text-[18px] font-semibold mt-2">
              {intelligence?.mostDelayedTeam || "No Data"}
            </h3>
          </div>

          {/* FASTEST */}

          <div>
            <p className="text-[#6E6A64] text-[11px] uppercase">
              Fastest Execution
            </p>

            <h3 className="text-[#7EDBA8] text-[18px] font-semibold mt-2">
              {intelligence?.fastestExecutionTeam || "No Data"}
            </h3>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProjectActivityTab;
