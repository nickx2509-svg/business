// StatCard.tsx
// Replaces the flat "label + number" pill with icon + value + trend.
// Trend direction is passed explicitly (not inferred) since "up" isn't
// always good — e.g. "Blocked Tasks +2" should read as bad, not growth.
"use client";

import React from "react";
import { ArrowUp, ArrowDown, Minus } from "lucide-react";

export interface StatCardData {
  icon: React.ReactNode;
  label: string;
  value: string | number;
  delta?: string; // e.g. "+1 this quarter", "-2 this week"
  trend?: "positive" | "negative" | "neutral";
  color: string;
}

function StatCard({
  icon,
  label,
  value,
  delta,
  trend = "neutral",
  color,
}: StatCardData) {
  const trendColor =
    trend === "positive"
      ? "#6FA383"
      : trend === "negative"
        ? "#C97B76"
        : "#56534D";
  const TrendIcon =
    trend === "positive" ? ArrowUp : trend === "negative" ? ArrowDown : Minus;

  return (
    <div
      className="flex-1 min-w-[150px] flex flex-col gap-2.5 px-4 py-3.5 rounded-[13px]"
      style={{ background: "#201E1D", border: "1px solid #2C2C2B" }}
    >
      <div className="flex items-center justify-between">
        <span style={{ color }}>{icon}</span>
        {delta && (
          <span
            className="flex items-center gap-1 text-[10px] font-semibold"
            style={{ color: trendColor }}
          >
            <TrendIcon size={10} />
            {delta}
          </span>
        )}
      </div>
      <div>
        <p className="text-[21px] font-bold leading-none text-[#EDEBE6] tracking-[-0.01em]">
          {value}
        </p>
        <p className="text-[10px] text-[#56534D] mt-1.5 uppercase tracking-[0.06em] font-semibold">
          {label}
        </p>
      </div>
    </div>
  );
}

export function StatCardRow({ stats }: { stats: StatCardData[] }) {
  return (
    <div className="flex items-stretch gap-2.5 mt-6 flex-wrap">
      {stats.map((s, i) => (
        <StatCard key={i} {...s} />
      ))}
    </div>
  );
}

export default StatCard;
