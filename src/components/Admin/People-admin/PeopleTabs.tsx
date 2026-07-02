"use client";

type Props = {
  tab: string;
  setTab: (tab: string) => void;
};

const tabs = ["Overview", "Analytics", "Tasks", "Activity"];

function PeopleTabs({ tab, setTab }: Props) {
  return (
    <div
      className="
        h-[60px]

        border-b border-[#343431]

        px-6

        flex items-center gap-2
      "
    >
      {tabs.map((item) => (
        <button
          key={item}
          onClick={() => setTab(item)}
          className={`
            h-[38px]
            px-4

            rounded-[12px]

            text-[13px]
            font-medium

            transition-all

            ${
              tab === item
                ? "bg-[#343431] text-[#F5F3EF]"
                : "text-[#8A847D] hover:bg-[#2F2F2C]"
            }
          `}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default PeopleTabs;
