type Props = {
  tab: string;
  setTab: (tab: string) => void;
};

function TeamTabs({ tab, setTab }: Props) {
  const tabs = ["Overview", "Members", "Tasks", "Activity", "Analytical"];

  return (
    <div className="flex items-center gap-3">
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
            transition-all
            ${
              tab === item
                ? "bg-[#B87B6A] text-[#1A1A18]"
                : "bg-[#2A2A27] text-[#A19B94]"
            }
          `}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export default TeamTabs;
