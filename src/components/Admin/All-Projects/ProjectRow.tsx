"use client";

type Props = {
  project: any;

  onClick: () => void;
};

function ProjectRow({ project, onClick }: Props) {
  function getHealthColor(health?: string) {
    switch (health) {
      case "HEALTHY":
        return {
          bg: "rgba(82,196,138,0.12)",
          border: "rgba(82,196,138,0.24)",
          text: "#7EDBA8",
          label: "Healthy",
        };

      case "AT_RISK":
        return {
          bg: "rgba(232,160,48,0.12)",
          border: "rgba(232,160,48,0.24)",
          text: "#F0B84A",
          label: "At Risk",
        };

      case "CRITICAL":
        return {
          bg: "rgba(232,96,96,0.12)",
          border: "rgba(232,96,96,0.24)",
          text: "#F28B82",
          label: "Critical",
        };

      default:
        return {
          bg: "rgba(124,141,255,0.12)",
          border: "rgba(124,141,255,0.24)",
          text: "#AEB8FF",
          label: "Unknown",
        };
    }
  }

  const health = getHealthColor(project.health);

  // SAFE FALLBACKS

  const progress = project.progress ?? 0;

  const completedTasks = project.completedTasks ?? 0;

  const totalTasks = project.totalTasks ?? 0;

  const teamCount = project.teamCount ?? 0;

  const memberCount = project.memberCount ?? 0;

  const description =
    project.description?.trim() || "No strategic description added yet.";

  const dueDate = project.dueDate || "No deadline";

  const priority = project.priority || "MEDIUM";

  return (
    <button
      onClick={onClick}
      className="
        w-full

        rounded-[28px]

        border border-[#343431]

        bg-[#1F1F1D]

        p-6

        hover:bg-[#252523]

        transition-all

        text-left
      "
    >
      <div className="flex items-start justify-between">
        {/* LEFT */}

        <div className="flex-1">
          {/* TOP */}

          <div className="flex items-center gap-3 flex-wrap">
            <h2
              className="
                text-[20px]
                font-semibold
                text-[#F5F3EF]
              "
            >
              {project.title || "Untitled Project"}
            </h2>

            {/* HEALTH */}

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
                {health.label}
              </span>
            </div>

            {/* STATUS */}

            <div
              className="
                h-[28px]

                px-3

                rounded-full

                border border-[rgba(255,255,255,0.08)]

                bg-[rgba(255,255,255,0.04)]

                flex items-center justify-center
              "
            >
              <span
                className="
                  text-[#B8B3AC]
                  text-[11px]
                  font-medium
                "
              >
                {project.status || "DRAFT"}
              </span>
            </div>
          </div>

          {/* DESCRIPTION */}

          <p
            className="
              text-[#7D7871]
              text-[13px]

              mt-3

              max-w-[720px]

              leading-[1.7]
            "
          >
            {description}
          </p>

          {/* STATS */}

          <div className="flex items-center gap-8 mt-6 flex-wrap">
            {/* PROGRESS */}

            <div>
              <p className="text-[#5F5B55] text-[11px] uppercase">Progress</p>

              <h3 className="text-[#F5F3EF] text-[15px] font-semibold mt-1">
                {progress}%
              </h3>
            </div>

            {/* TASKS */}

            <div>
              <p className="text-[#5F5B55] text-[11px] uppercase">Tasks</p>

              <h3 className="text-[#F5F3EF] text-[15px] font-semibold mt-1">
                {completedTasks}/{totalTasks}
              </h3>
            </div>

            {/* TEAMS */}

            <div>
              <p className="text-[#5F5B55] text-[11px] uppercase">Teams</p>

              <h3 className="text-[#F5F3EF] text-[15px] font-semibold mt-1">
                {teamCount}
              </h3>
            </div>

            {/* MEMBERS */}

            <div>
              <p className="text-[#5F5B55] text-[11px] uppercase">Members</p>

              <h3 className="text-[#F5F3EF] text-[15px] font-semibold mt-1">
                {memberCount}
              </h3>
            </div>
          </div>
        </div>

        {/* RIGHT */}

        <div className="flex flex-col items-end">
          {/* PRIORITY */}

          <div
            className="
              h-[30px]

              px-3

              rounded-full

              bg-[rgba(124,141,255,0.10)]

              border border-[rgba(124,141,255,0.20)]

              flex items-center justify-center
            "
          >
            <span
              className="
                text-[#AEB8FF]
                text-[11px]
                font-medium
              "
            >
              {priority}
            </span>
          </div>

          {/* DEADLINE */}

          <div className="mt-10 text-right">
            <p className="text-[#5F5B55] text-[11px] uppercase">Deadline</p>

            <h3 className="text-[#F5F3EF] text-[14px] font-medium mt-1">
              {dueDate}
            </h3>
          </div>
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
              width: `${progress}%`,
            }}
            className="
              h-full

              rounded-full

              bg-[#7C8DFF]

              transition-all
            "
          />
        </div>
      </div>
    </button>
  );
}

export default ProjectRow;
