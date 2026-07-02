"use client";

type Props = {
  tab: string;
  setTab: (tab: string) => void;
};

function DepartmentTabs({ tab, setTab }) {
  const tabs = [
    "Overview",
    "Employee",
    "projects",
    "Analytics",
    "Activity",
    "Teams",
    "Settings",
  ];

  return (
    <div className="flex items-center gap-2">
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

export default DepartmentTabs;
