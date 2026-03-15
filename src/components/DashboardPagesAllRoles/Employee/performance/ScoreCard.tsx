type Props = {
  score: number;
  streak: number;
};

export default function ScoreCard({ score, streak }: Props) {
  const scoreColor =
    score >= 80 ? "#3aaa6e" : score >= 50 ? "#e8a020" : "#c0504f";

  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="rounded-xl p-6" style={{ background: "#242424" }}>
        <p
          className="text-[11px] uppercase tracking-wider mb-3"
          style={{ color: "#555" }}
        >
          Performance Score
        </p>
        <p className="text-[48px] font-medium" style={{ color: scoreColor }}>
          {score}
          <span className="text-[20px] ml-1" style={{ color: "#555" }}>
            /100
          </span>
        </p>
        <div
          className="mt-3 h-1.5 rounded-full"
          style={{ background: "#1a1a1a" }}
        >
          <div
            className="h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${score}%`, background: scoreColor }}
          />
        </div>
        <p className="text-[11px] mt-2" style={{ color: "#555" }}>
          {score >= 80
            ? "Excellent work"
            : score >= 50
              ? "Keep it up"
              : "Needs improvement"}
        </p>
      </div>

      <div className="rounded-xl p-6" style={{ background: "#242424" }}>
        <p
          className="text-[11px] uppercase tracking-wider mb-3"
          style={{ color: "#555" }}
        >
          Current Streak
        </p>
        <p className="text-[48px] font-medium" style={{ color: "#e8a020" }}>
          {streak}
          <span className="text-[20px] ml-1" style={{ color: "#555" }}>
            days
          </span>
        </p>
        <p className="text-[11px] mt-5" style={{ color: "#555" }}>
          {streak === 0
            ? "Complete a task today to start your streak"
            : streak >= 7
              ? "Incredible consistency"
              : "Keep going"}
        </p>
      </div>
    </div>
  );
}
