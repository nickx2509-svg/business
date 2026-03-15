type Props = {
  total: number;
  done: number;
  inFocus: number;
  overdue: number;
};

export default function EmployeeStatsRow({
  total,
  done,
  inFocus,
  overdue,
}: Props) {
  const stats = [
    {
      label: "Tasks Today",
      value: total,
      sub: "assigned to you",
      color: "#8b7cf6",
    },
    {
      label: "Completed",
      value: done,
      sub: "verified today",
      color: "#3aaa6e",
    },
    {
      label: "In Focus",
      value: inFocus,
      sub: "working now",
      color: "#8b7cf6",
    },
    {
      label: "Overdue",
      value: overdue,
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
