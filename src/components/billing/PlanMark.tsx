export default function PlanMark({ size = 44, nodes = 3 }: { size?: number; nodes?: number }) {
  const pts = [[24, 8], [10, 28], [38, 28], [24, 40]].slice(0, nodes + 1);
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="#C8CACD" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
      {pts.slice(1).map((p, i) => <line key={i} x1={pts[0][0]} y1={pts[0][1]} x2={p[0]} y2={p[1]} />)}
      {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={i ? 3.6 : 5} fill={i ? "none" : "#5C9AEA"} stroke={i ? "#C8CACD" : "#5C9AEA"} />)}
    </svg>
  );
}