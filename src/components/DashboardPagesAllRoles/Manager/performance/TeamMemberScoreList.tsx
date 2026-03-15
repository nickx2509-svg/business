import { MemberStat } from "@/hook/usePerformance";

type Props = { members: MemberStat[] };

export default function TeamMemberScoreList({ members }: Props) {
  const sorted = [...members].sort((a, b) => b.score - a.score);

  if (sorted.length === 0) {
    return (
      <div
        className="flex items-center justify-center h-24 rounded-xl"
        style={{ background: "#1e1e1e" }}
      >
        <p className="text-[13px]" style={{ color: "#444" }}>
          No team members yet
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      {sorted.map((m, i) => {
        const scoreColor =
          m.score >= 80 ? "#3aaa6e" : m.score >= 50 ? "#e8a020" : "#c0504f";

        const initials = (m.name ?? "?")
          .split(" ")
          .map((n: string) => n[0])
          .join("")
          .toUpperCase()
          .slice(0, 2);

        return (
          <div
            key={m.userId}
            className="flex items-center gap-4 px-4 py-3 rounded-xl"
            style={{ background: "#242424" }}
          >
            <span
              className="text-[12px] w-5 text-center"
              style={{ color: "#555" }}
            >
              {i + 1}
            </span>
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-[11px] font-medium shrink-0"
              style={{ background: "#1e1640", color: "#8b7cf6" }}
            >
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] text-foreground">{m.name}</p>
              <p className="text-[11px] text-muted">
                {m.verified} verified · {m.rejected} rejected
              </p>
            </div>
            <div className="text-right shrink-0">
              <p
                className="text-[18px] font-medium"
                style={{ color: scoreColor }}
              >
                {m.score}
              </p>
              <p className="text-[10px]" style={{ color: "#555" }}>
                / 100
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
