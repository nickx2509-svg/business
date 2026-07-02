"use client";

type Props = {
  team: any;
  onClick?: () => void;
};

function TeamRow({ team, onClick }: Props) {
  function getStatusStyles(status: string) {
    switch (status) {
      case "Healthy":
        return {
          bg: "rgba(82,196,138,0.12)",
          text: "#7EDBA8",
          border: "rgba(82,196,138,0.2)",
        };

      case "Needs Attention":
        return {
          bg: "rgba(232,96,96,0.12)",
          text: "#F28B82",
          border: "rgba(232,96,96,0.2)",
        };

      default:
        return {
          bg: "rgba(184,123,106,0.12)",
          text: "#D9A392",
          border: "rgba(184,123,106,0.2)",
        };
    }
  }

  const styles = getStatusStyles(team.status);

  return (
    <div
      onClick={onClick}
      className="
rounded-[28px]


    border border-[#343431]

    bg-[#1F1F1D]

    px-6
    py-5

    hover:bg-[#262623]

    transition-all duration-200

    cursor-pointer
  "
    >
      <div className="flex items-center justify-between">
        {/* LEFT */}

        <div className="flex-1">
          {/* NAME */}

          <div className="flex items-center gap-3">
            <div
              className="
            w-[46px]
            h-[46px]

            rounded-[14px]

            bg-[rgba(184,123,106,0.12)]

            border border-[rgba(184,123,106,0.16)]

            flex items-center justify-center

            text-[#D9A392]
            text-[15px]
            font-semibold
          "
            >
              {team.name[0]}
            </div>

            <div>
              <h2 className="text-[16px] text-[#F5F3EF] font-semibold">
                {team.name}
              </h2>

              <p className="text-[12px] text-[#7D7871] mt-1">
                {team.description}
              </p>
            </div>
          </div>

          {/* META */}

          <div className="flex items-center gap-8 mt-5">
            {/* MANAGER */}

            <div>
              <p className="text-[#66625D] text-[11px] uppercase">Manager</p>

              <h3 className="text-[#D8D2CA] text-[13px] mt-2">
                {team.manager}
              </h3>
            </div>

            {/* MEMBERS */}

            <div>
              <p className="text-[#66625D] text-[11px] uppercase">Members</p>

              <h3 className="text-[#D8D2CA] text-[13px] mt-2">
                {team.members}
              </h3>
            </div>

            {/* TASKS */}

            <div>
              <p className="text-[#66625D] text-[11px] uppercase">
                Active Tasks
              </p>

              <h3 className="text-[#D8D2CA] text-[13px] mt-2">
                {team.activeTasks}
              </h3>
            </div>
          </div>
        </div>

        {/* RIGHT */}

        <div className="flex items-center gap-8">
          {/* PRODUCTIVITY */}

          <div className="text-right">
            <p className="text-[#66625D] text-[11px] uppercase">Productivity</p>

            <h2 className="text-[#F5F3EF] text-[24px] font-semibold mt-2">
              {team.productivity}%
            </h2>
          </div>

          {/* STATUS */}

          <div
            style={{
              background: styles.bg,
              borderColor: styles.border,
            }}
            className="
          h-[34px]

          px-4

          rounded-full

          border

          flex items-center justify-center
        "
          >
            <span
              style={{
                color: styles.text,
              }}
              className="text-[12px] font-medium"
            >
              {team.status}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TeamRow;
