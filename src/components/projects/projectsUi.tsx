"use client";

import { useEffect, useState } from "react";
import { HEALTH_UI, type Health } from "./projectsData";

/* Today's date, set after the page loads so server and browser agree */
export function useToday() {
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    setToday(d);
  }, []);
  return today;
}

export function dateAt(today: Date | null, off: number): Date | null {
  if (!today) return null;
  const d = new Date(today);
  d.setDate(d.getDate() + off);
  return d;
}

export function fmtDate(today: Date | null, off: number, withYear = false) {
  const d = dateAt(today, off);
  if (!d) return "";
  return new Intl.DateTimeFormat(undefined, {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  }).format(d);
}

export function dueText(off: number, today: Date | null) {
  if (off === 0) return "Due today";
  if (off === 1) return "Due tomorrow";
  if (off < 0) return `${-off} ${-off === 1 ? "day" : "days"} overdue`;
  if (off <= 14) return `Due in ${off} days`;
  return `Due ${fmtDate(today, off)}`;
}

export function HealthPill({ health }: { health: Health }) {
  const h = HEALTH_UI[health];
  return (
    <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-[12px] font-medium ${h.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${h.dot}`} />
      {h.label}
    </span>
  );
}

export function ProgressRing({ value, size = 38, health }: { value: number; size?: number; health: Health }) {
  const stroke = 3.5;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const color =
    health === "AT_RISK" ? "var(--danger)" : health === "ON_TRACK" ? "var(--st-verified)" : "var(--fg-muted)";
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--active)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * value) / 100}
        />
      </svg>
      <span className="tabular absolute inset-0 flex items-center justify-center text-[10.5px] font-medium text-fg">
        {value}
      </span>
    </span>
  );
}