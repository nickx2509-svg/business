// components/DashboardPagesAllRoles/Employee/coach/CoachTipCard.tsx
type Props = {
  tip: string;
  index: number;
};

export default function CoachTipCard({ tip, index }: Props) {
  const colors = [
    { color: "#8b7cf6", bg: "#1e1640", border: "#2d2358" },
    { color: "#3aaa6e", bg: "#153a26", border: "#1f4d33" },
    { color: "#e8a020", bg: "#2a1f08", border: "#3a2a10" },
  ];

  const c = colors[index % 3];

  return (
    <div
      className="rounded-xl p-5"
      style={{ background: c.bg, border: `1px solid ${c.border}` }}
    >
      <div className="flex items-start gap-3">
        <div
          className="w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0 mt-0.5"
          style={{ background: c.color, color: "#0a0a0a" }}
        >
          {index + 1}
        </div>
        <p className="text-[13px] leading-relaxed" style={{ color: c.color }}>
          {tip}
        </p>
      </div>
    </div>
  );
}
