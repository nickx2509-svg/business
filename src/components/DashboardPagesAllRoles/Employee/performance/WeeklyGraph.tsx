"use client";

import { WeekDay } from "@/hook/usePerformance";

type Props = { weekly: WeekDay[] };

export default function WeeklyGraph({ weekly }: Props) {
  const max = Math.max(...weekly.map((d) => d.count), 1);

  return (
    <div className="rounded-xl p-5" style={{ background: "#242424" }}>
      <p
        className="text-[11px] uppercase tracking-wider mb-5"
        style={{ color: "#555" }}
      >
        Tasks completed — last 7 days
      </p>
      <div className="flex items-end gap-3 h-28">
        {weekly.map((d, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-2">
            <p
              className="text-[11px]"
              style={{ color: d.count > 0 ? "#8b7cf6" : "#444" }}
            >
              {d.count > 0 ? d.count : ""}
            </p>
            <div
              className="w-full rounded-t-lg transition-all duration-500"
              style={{
                height: `${Math.max((d.count / max) * 100, 4)}%`,
                background: d.count > 0 ? "#1e1640" : "#1a1a1a",
                border: d.count > 0 ? "1px solid #2d2358" : "1px solid #222",
              }}
            />
            <p className="text-[10px]" style={{ color: "#444" }}>
              {d.day}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
