type Props = {
  total: number;
  done: number;
  overdue: number;
};

export default function StatsRow({ total, done, overdue }: Props) {
  const focusMinutes = 20; // wire up later from task.actualMinutes

  const stats = [
    { label: "Today's Tasks", value: total, color: "#8b7cf6", bg: "#1e1640" },
    { label: "Completed", value: done, color: "#3aaa6e", bg: "#153a26" },
    {
      label: "Focus Time",
      value: `${Math.floor(focusMinutes / 60)}h ${focusMinutes % 60}m`,
      color: "#e8a020",
      bg: "#2a1f08",
    },
    { label: "Overdue", value: overdue, color: "#c0504f", bg: "#301414" },
  ];

  return (
    <div className="grid grid-cols-4 gap-3 mb-6">
      {stats.map((s) => (
        <div
          key={s.label}
          className="rounded-xl p-4"
          style={{ background: "#2a2a2a" }}
        >
          <p
            className="text-[10px] font-medium uppercase tracking-wider mb-1"
            style={{ color: s.color }}
          >
            {s.label}
          </p>
          <p className="text-[22px] font-medium text-foreground">{s.value}</p>
          <div
            className="mt-2 h-[3px] rounded-full"
            style={{ background: "#1a1a1a" }}
          >
            <div
              className="h-[3px] rounded-full"
              style={{
                background: s.color,
                width: total > 0 ? `${(done / total) * 100}%` : "0%",
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
