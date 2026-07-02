"use client";

import PeoplePanel from "./PeoplePanel";

type Props = {
  person: any;
  onClick: () => void;
};
function getPerformanceStyles(performance: string) {
  switch (performance) {
    case "HIGH":
      return {
        bg: "rgba(232,96,96,0.12)",
        border: "rgba(232,96,96,0.22)",
        text: "#F28B82",
      };

    case "MEDIUM":
      return {
        bg: "rgba(232,160,48,0.12)",
        border: "rgba(232,160,48,0.22)",
        text: "#F0B84A",
      };

    default:
      return {
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.22)",
        text: "#7EDBA8",
      };
  }
}

function getRoleStyles(role: string) {
  switch (role) {
    case "ADMIN":
      return {
        bg: "rgba(91,147,163,0.14)",
        border: "rgba(91,147,163,0.24)",
        text: "#C7EAF5",
      };

    case "MANAGER":
      return {
        bg: "rgba(184,155,114,0.14)",
        border: "rgba(184,155,114,0.24)",
        text: "#E6D3B0",
      };

    default:
      return {
        bg: "rgba(82,196,138,0.12)",
        border: "rgba(82,196,138,0.22)",
        text: "#7EDBA8",
      };
  }
}
function PeopleRow({ person, onClick }: Props) {
  const performance = getPerformanceStyles(person.performance);
  const roleStyles = getRoleStyles(person.role);

  return (
    <div
      onClick={onClick}
      className="
        group
        w-full
        h-[96px]

        rounded-[22px]

        border border-[#2F2F2C]

        bg-[#242422]

        px-6

        flex items-center justify-between

        hover:bg-[#2B2B28]
        hover:border-[#3A3A36]

        transition-all duration-200

        cursor-pointer
      "
    >
      {/* LEFT SIDE */}

      <div className="flex items-center gap-4 min-w-0 flex-1">
        {/* AVATAR */}

        <div className="relative flex-shrink-0">
          <div
            className="
              w-[54px]
              h-[54px]

              rounded-full

              bg-[#31312E]

              border border-[#3D3D39]

              flex items-center justify-center

              text-[#F5F3EF]
              text-[16px]
              font-semibold
            "
          >
            {person.name[0]}
          </div>

          {/* ACTIVE DOT */}

          <div
            className={`
              absolute
              bottom-0
              right-0

              w-[12px]
              h-[12px]

              rounded-full

              border-2 border-[#242422]

              ${person.active ? "bg-[#52C48A]" : "bg-[#5A5651]"}
            `}
          />
        </div>

        {/* USER INFO */}

        <div className="min-w-0 flex-1">
          {/* TOP */}

          <div className="flex items-center gap-2 flex-wrap">
            <h3
              className="
                text-[15px]
                text-[#F5F3EF]
                font-medium
                truncate
              "
            >
              {person.name}
            </h3>
            <div
              style={{
                background: roleStyles.bg,
                borderColor: roleStyles.border,
              }}
              className="
    h-[24px]
    px-2.5

    rounded-full
    border

    flex items-center

    flex-shrink-0
  "
            >
              <span
                style={{
                  color: roleStyles.text,
                }}
                className="text-[10px] font-medium"
              >
                {person.role}
              </span>
            </div>

            {/* PERFORMANCE */}

            <div
              style={{
                background: performance.bg,
                borderColor: performance.border,
              }}
              className="
                h-[24px]
                px-2.5

                rounded-full
                border

                flex items-center

                flex-shrink-0
              "
            >
              <span
                style={{
                  color: performance.text,
                }}
                className="text-[10px] font-medium"
              >
                {person.performance}
              </span>
            </div>
          </div>

          {/* EMAIL */}

          <p className="text-[12px] text-[#7D7871] mt-1 truncate">
            {person.email}
          </p>

          {/* CURRENT TASK */}

          <div className="flex items-center gap-2 mt-2 min-w-0">
            <div className="w-[5px] h-[5px] rounded-full bg-[#5B93A3] flex-shrink-0" />

            <p
              className="
                text-[12px]
                text-[#BDB7B0]

                truncate
              "
            >
              {person.currentTask}
            </p>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}

      <div
        className="
          flex items-center

          gap-10

          ml-8

          flex-shrink-0
        "
      >
        {/* FOCUS */}

        <div className="w-[70px] text-right">
          <p className="text-[10px] text-[#6F6A63] uppercase tracking-wide">
            Focus
          </p>

          <h3 className="text-[15px] text-[#F5F3EF] font-semibold mt-1">
            {person.todayFocusHours}h
          </h3>
        </div>

        {/* PRODUCTIVITY */}

        <div className="w-[90px] text-right">
          <p className="text-[10px] text-[#6F6A63] uppercase tracking-wide">
            Productivity
          </p>

          <h3 className="text-[15px] text-[#C7EAF5] font-semibold mt-1">
            {person.productivityScore}%
          </h3>
        </div>

        {/* TASKS */}

        <div className="w-[80px] text-right">
          <p className="text-[10px] text-[#6F6A63] uppercase tracking-wide">
            Tasks
          </p>

          <h3 className="text-[15px] text-[#F5F3EF] font-semibold mt-1">
            {person.tasksCompleted}
          </h3>
        </div>

        {/* STATUS */}

        <div
          className="
            w-[130px]

            h-[36px]

            rounded-[12px]

            bg-[#2E2E2B]

            border border-[#383834]

            px-3

            flex items-center gap-2
          "
        >
          <div
            className={`
              w-[7px]
              h-[7px]
              rounded-full
              flex-shrink-0

              ${person.active ? "bg-[#52C48A]" : "bg-[#5A5651]"}
            `}
          />

          <span
            className="
              text-[12px]
              text-[#D7D2CB]

              truncate
            "
          >
            {person.status}
          </span>
        </div>
      </div>
    </div>
  );
}

export default PeopleRow;
