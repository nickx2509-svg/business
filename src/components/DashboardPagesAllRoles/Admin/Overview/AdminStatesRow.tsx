type Props = {
  totalEmployees: number;
  activeNow: number;
  tasksToday: number;
  pendingProofs: number;
  overdue: number;
  totalTeams: number;
};

export default function AdminStatsRow({
  totalEmployees,
  activeNow,
  tasksToday,
  pendingProofs,
  overdue,
  totalTeams,
}: Props) {
  const stats = [
    {
      label: "Employees",
      value: totalEmployees,
      sub: "in company",
      color: "#8b7cf6",
    },
    {
      label: "Teams",
      value: totalTeams,
      sub: "active teams",
      color: "#8b7cf6",
    },
    {
      label: "Active Now",
      value: activeNow,
      sub: "in focus",
      color: "#3aaa6e",
    },
    {
      label: "Tasks Today",
      value: tasksToday,
      sub: "total tasks",
      color: "#8b7cf6",
    },
    {
      label: "Pending Review",
      value: pendingProofs,
      sub: "proofs waiting",
      color: "#e8a020",
    },
    {
      label: "Overdue",
      value: overdue,
      sub: "need attention",
      color: "#c0504f",
    },
  ];

  return (
    <div className="grid grid-cols-3 gap-3 mb-8 md:grid-cols-6">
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
