"use client";

type Props = {
  tab: string;

  setTab: (value: string) => void;
};

const tabs = [
  "Overview",
  "Tasks",
  "Teams",
  "Activity",
  "Analytics",
  "Settings",
];

function ProjectTabs({ tab, setTab }: Props) {
  return (
    <div className="flex items-center gap-3">
      {tabs.map((item) => {
        const active = tab === item;

        return (
          <button
            key={item}
            onClick={() => setTab(item)}
            className={`
              h-[40px]
              px-4

              rounded-[14px]

              text-[13px]
              font-medium

              border

              transition-all duration-200

              ${
                active
                  ? `
                    bg-[rgba(124,141,255,0.14)]

                    border-[rgba(124,141,255,0.24)]

                    text-[#AEB8FF]
                  `
                  : `
                    bg-[#2A2A27]

                    border-[#343431]

                    text-[#8B8680]

                    hover:bg-[#31312D]
                  `
              }
            `}
          >
            {item}
          </button>
        );
      })}
    </div>
  );
}

export default ProjectTabs;
