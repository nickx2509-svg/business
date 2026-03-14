type Props = {
  memberCount: number;
  pendingCount: number;
  verifiedToday: number;
  overdueCount: number;
};

export default function OverviewStatsRow({
  memberCount,
  pendingCount,
  verifiedToday,
  overdueCount,
}: Props) {
  const stats = [
    {
      label: "Team Members",
      value: memberCount,
      sub: "in your team",
      color: "#8b7cf6",
    },
    {
      label: "Pending Review",
      value: pendingCount,
      sub: "proofs waiting",
      color: "#e8a020",
    },
    {
      label: "Verified Today",
      value: verifiedToday,
      sub: "tasks completed",
      color: "#3aaa6e",
    },
    {
      label: "Overdue",
      value: overdueCount,
      sub: "need attention",
      color: "#c0504f",
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 mb-8">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl p-4"
          style={{ background: "#242424" }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-wider mb-1"
            style={{ color: s.color }}
          >
            {s.label}
          </p>
          <p className="text-[22px] font-medium text-foreground">{s.value}</p>
          <p className="text-[11px] mt-1" style={{ color: "#555" }}>
            {s.sub}
          </p>
        </div>
      ))}
    </div>
  );
}
