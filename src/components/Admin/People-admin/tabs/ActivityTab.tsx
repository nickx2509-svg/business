"use client";

import {
  CheckCircle2,
  Clock3,
  AlertTriangle,
  MessageSquare,
} from "lucide-react";

type Props = {
  activity: any;
};

function getActivityStyles(type: string) {
  switch (type) {
    case "TASK_COMPLETED":
      return {
        icon: CheckCircle2,
        iconColor: "#7EDBA8",
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.2)",
      };

    case "BLOCKED":
      return {
        icon: AlertTriangle,
        iconColor: "#F28B82",
        bg: "rgba(232,96,96,0.12)",
        border: "rgba(232,96,96,0.2)",
      };

    case "COMMENT":
      return {
        icon: MessageSquare,
        iconColor: "#D6B48A",
        bg: "rgba(184,155,114,0.12)",
        border: "rgba(184,155,114,0.2)",
      };

    default:
      return {
        icon: Clock3,
        iconColor: "#C7C7C7",
        bg: "rgba(120,120,120,0.12)",
        border: "rgba(120,120,120,0.2)",
      };
  }
}

function ActivityTab({ activity }: Props) {
  return (
    <div className="flex flex-col gap-6">
      {/* TOP STATS */}

      <div className="grid grid-cols-3 gap-4">
        {/* ACTIVE TODAY */}

        <div
          className="
            rounded-[24px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[#7D7871] text-[13px]">Activity Events</p>

          <h2 className="text-[32px] text-[#F5F3EF] font-semibold mt-3">42</h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Actions recorded today
          </p>
        </div>

        {/* RESPONSE */}

        <div
          className="
            rounded-[24px]
            border border-[#343431]
            bg-[#1F1F1D]
            p-5
          "
        >
          <p className="text-[#7D7871] text-[13px]">Avg Response</p>

          <h2 className="text-[32px] text-[#F5F3EF] font-semibold mt-3">4m</h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Average collaboration delay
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
          <p className="text-[#7D7871] text-[13px]">Current Status</p>

          <h2 className="text-[24px] text-[#F5F3EF] font-semibold mt-4">
            {activity?.length || 0} Events
          </h2>

          <p className="text-[#8A847D] text-[12px] mt-2">
            Live operational state
          </p>
        </div>
      </div>

      {/* TIMELINE */}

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
          <h2 className="text-[20px] text-[#F5F3EF] font-semibold">
            Operational Timeline
          </h2>

          <p className="text-[#7D7871] text-[13px] mt-2">
            Live activity and workflow events
          </p>
        </div>

        {/* TIMELINE ITEMS */}

        <div className="flex flex-col">
          {activity?.map((item, index) => {
            const styles = getActivityStyles(item.type);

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
                  <Icon size={16} color={styles.iconColor} />
                </div>

                {/* CONTENT */}

                <div className="flex-1 pt-1">
                  <div className="flex items-center justify-between">
                    <h3 className="text-[15px] text-[#F5F3EF] font-medium">
                      {item.title}
                    </h3>

                    <p className="text-[#77726B] text-[12px]">{item.time}</p>
                  </div>

                  <p className="text-[#8A847D] text-[13px] mt-2">
                    {item?.type} triggered this workflow activity.
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default ActivityTab;
