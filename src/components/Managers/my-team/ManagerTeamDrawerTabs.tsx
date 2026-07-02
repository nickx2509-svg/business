"use client";

type Props = {
  tab: string;
  setTab: (tab: string) => void;
};

const tabs = [
  "Overview",
  "Members",
  "Tasks",
  "Performance",
  "Activity",
  "Settings",
];

function ManagerTeamDrawerTabs({ tab, setTab }: Props) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto">
      {tabs.map((item) => (
        <button
          key={item}
          onClick={() => setTab(item)}
          className={`
            h-[42px]
            px-5

            rounded-[14px]

            text-[13px]
            font-medium

            whitespace-nowrap

            transition-all duration-200

            ${
              tab === item
                ? "bg-[#343431] text-[#F5F3EF] border border-[#454541]"
                : "text-[#8A847D] hover:bg-[#2F2F2C] hover:text-[#F5F3EF]"
            }
          `}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default ManagerTeamDrawerTabs;
