"use client";

type Props = {
  tab: string;
  setTab: (tab: string) => void;
};

function PeopleDrawerTabs({ tab, setTab }: Props) {
  const tabs = [
    "Overview",
    "Tasks",
    "Analytics",
    "Timeline",
    "Files",
    "Notes",
    "Performance",
    "Settings",
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
      {tabs.map((item) => (
        <button
          key={item}
          onClick={() => setTab(item)}
          className={`
            h-[42px]
            px-5

            rounded-[14px]

            whitespace-nowrap

            text-[13px]
            font-medium

            transition-all
            duration-200

            ${
              tab === item
                ? `
                  bg-[#343431]
                  border border-[#454541]
                  text-[#F5F3EF]
                  shadow-[0_0_0_1px_rgba(255,255,255,0.02)]
                `
                : `
                  text-[#8A847D]
                  hover:bg-[#2C2C29]
                  hover:text-[#F5F3EF]
                `
            }
          `}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default PeopleDrawerTabs;
