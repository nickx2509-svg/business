"use client";

import { CheckCircle2, AlertTriangle, Clock3, Users } from "lucide-react";

import { useTeamActivity } from "../../../../hook/useTeamActivity";

type Props = {
  team: any;
};

function TeamActivityTab({ team }: Props) {
  const { data, loading } = useTeamActivity(team?._id || "");

  const activity = data?.activity || [];

  const stats = data?.stats;

  function getStyles(type: string) {
    switch (type) {
      case "TASK_COMPLETED":
        return {
          icon: CheckCircle2,

          bg: "rgba(82,196,138,0.12)",

          border: "rgba(82,196,138,0.2)",

          color: "#7EDBA8",
        };

      case "BLOCKED":
        return {
          icon: AlertTriangle,

          bg: "rgba(232,96,96,0.12)",

          border: "rgba(232,96,96,0.2)",

          color: "#F28B82",
        };

      case "MEMBER_JOINED":
        return {
          icon: Users,

          bg: "rgba(184,123,106,0.12)",

          border: "rgba(184,123,106,0.2)",

          color: "#D9A392",
        };

      default:
        return {
          icon: Clock3,

          bg: "rgba(214,180,138,0.12)",

          border: "rgba(214,180,138,0.2)",

          color: "#D6B48A",
        };
    }
  }

  if (loading) {
    return (
      <div
        className="
          h-[300px]

          flex items-center justify-center

          text-[#7D7871]
          text-[14px]
        "
      >
        Loading team activity...
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {/* HEADER */}

      <div>
        <h2
          className="
            text-[22px]
            font-semibold
            text-[#F5F3EF]
          "
        >
          Team Activity
        </h2>

        <p className="text-[#7D7871] text-[13px] mt-2">
          Live operational events and workforce execution timeline.
        </p>
      </div>

      {/* STATS */}

      <div className="grid grid-cols-4 gap-4">
        {/* EVENTS */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Activity Events</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.totalEvents || 0}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Actions recorded inside this team
          </p>
        </div>

        {/* ACTIVE */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Active Members</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.activeMembers || 0}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Workforce currently active
          </p>
        </div>

        {/* COMPLETED */}

        <div
          className="
            rounded-[22px]

            border border-[#343431]

            bg-[#1F1F1D]

            p-5
          "
        >
          <p className="text-[#7D7871] text-[12px]">Verified Tasks</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.completedTasks || 0}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Successfully completed workflows
          </p>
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
          <p className="text-[#7D7871] text-[12px]">Blocked Work</p>

          <h3 className="text-[30px] text-[#F5F3EF] font-semibold mt-4">
            {stats?.blockedTasks || 0}
          </h3>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Operational bottlenecks
          </p>
        </div>
      </div>

      {/* TIMELINE */}

      <div
        className="
          rounded-[30px]

          border border-[#343431]

          bg-[#1F1F1D]

          p-6
        "
      >
        {/* HEADER */}

        <div className="mb-8">
          <h3
            className="
              text-[20px]
              font-semibold
              text-[#F5F3EF]
            "
          >
            Operational Timeline
          </h3>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Live activity feed and execution movement.
          </p>
        </div>

        {/* EMPTY STATE */}

        {activity.length === 0 && (
          <div
            className="
              h-[260px]

              rounded-[24px]

              border border-[#343431]

              bg-[#252522]

              flex flex-col items-center justify-center
            "
          >
            <div
              className="
                w-[72px]
                h-[72px]

                rounded-full

                bg-[#2D2D2A]

                border border-[#343431]

                flex items-center justify-center
              "
            >
              <Clock3 size={28} className="text-[#7D7871]" />
            </div>

            <h3 className="text-[#F5F3EF] text-[18px] font-semibold mt-6">
              No Activity Yet
            </h3>

            <p className="text-[#7D7871] text-[13px] mt-2 text-center max-w-[320px]">
              Team activity timeline will appear once members start executing
              workflows and tasks.
            </p>
          </div>
        )}

        {/* TIMELINE ITEMS */}

        {activity.length > 0 && (
          <div className="flex flex-col">
            {activity.map((item: any, index: number) => {
              const styles = getStyles(item.type);

              const Icon = styles.icon;

              return (
                <div
                  key={item._id}
                  className="
                      relative

                      flex gap-5

                      pb-8
                    "
                >
                  {/* LINE */}

                  {index !== activity.length - 1 && (
                    <div
                      className="
                          absolute
                          left-[20px]
                          top-[44px]

                          w-[1px]
                          h-full

                          bg-[#343431]
                        "
                    />
                  )}

                  {/* ICON */}

                  <div
                    style={{
                      background: styles.bg,

                      borderColor: styles.border,
                    }}
                    className="
                        relative
                        z-10

                        w-[40px]
                        h-[40px]

                        rounded-full

                        border

                        flex items-center justify-center

                        flex-shrink-0
                      "
                  >
                    <Icon size={16} color={styles.color} />
                  </div>

                  {/* CONTENT */}

                  <div className="flex-1 pt-1">
                    <div className="flex items-center justify-between gap-5">
                      <h4 className="text-[#F5F3EF] text-[15px] font-medium">
                        {item.title}
                      </h4>

                      <p className="text-[#77726B] text-[12px] whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <p className="text-[#8A847D] text-[13px] mt-2">
                      {item.user} triggered this operational activity.
                    </p>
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

export default TeamActivityTab;
