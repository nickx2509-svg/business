import { PerformanceData } from "@/hook/usePerformance";

type Props = {
  breakdown: PerformanceData["breakdown"];
};

export default function StatsBreakdown({ breakdown }: Props) {
  const stats = [
    { label: "Total Tasks", value: breakdown.total ?? 0, color: "#8b7cf6" },
    { label: "Verified", value: breakdown.verified ?? 0, color: "#3aaa6e" },
    { label: "Rejected", value: breakdown.rejected ?? 0, color: "#c0504f" },
    { label: "Overdue", value: breakdown.overdue ?? 0, color: "#c0504f" },
    {
      label: "On Time Rate",
      value: `${breakdown.onTimeRate ?? 0}%`,
      color: "#3aaa6e",
    },
  ];

  return (
    <div className="grid grid-cols-5 gap-3">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl p-4"
          style={{ background: "#242424" }}
        >
          <p
            className="text-[10px] uppercase tracking-wider mb-1"
            style={{ color: s.color }}
          >
            {s.label}
          </p>
          <p className="text-[22px] font-medium text-foreground">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
