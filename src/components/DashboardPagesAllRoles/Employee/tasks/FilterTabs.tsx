import { FilterType } from "./MainTasksPage";

type Props = {
  active: FilterType;
  counts: Record<FilterType, number>;
  onChange: (f: FilterType) => void;
};

const TABS: { key: FilterType; label: string }[] = [
  { key: "all", label: "All" },
  { key: "focus", label: "In Focus" },
  { key: "pending", label: "Pending" },
  { key: "done", label: "Done" },
  { key: "rejected", label: "Rejected" },
];

export default function FilterTabs({ active, counts, onChange }: Props) {
  return (
    <div
      className="flex gap-1 mb-5 p-1 rounded-xl w-fit"
      style={{ background: "#1a1a1a" }}
    >
      {TABS.map((tab) => (
        <button
          key={tab.key}
          onClick={() => onChange(tab.key)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[12px] transition-colors duration-150"
          style={{
            background: active === tab.key ? "#2a2a2a" : "transparent",
            color: active === tab.key ? "#ececec" : "#555",
          }}
        >
          {tab.label}
          {counts[tab.key] > 0 && (
            <span
              className="text-[10px] px-1.5 rounded-full"
              style={{
                background: active === tab.key ? "#333" : "#222",
                color: active === tab.key ? "#888" : "#444",
              }}
            >
              {counts[tab.key]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
