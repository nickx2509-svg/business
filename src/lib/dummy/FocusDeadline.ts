// lib/focusDeadline.ts
//
// Pure helper functions — no React, no state. Keeps FocusDeadlineBar a
// dumb rendering component and makes the tier logic independently testable.

import { DeadlineState, DeadlineTier } from "../types/focus";

const TIER_COLOR: Record<DeadlineTier, string> = {
  far: "#6F9C77",
  approaching: "#B98A4F",
  close: "#D97758",
  critical: "#AD6259",
  overdue: "#8C4038",
};

function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(Math.abs(ms) / 60000));
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) return `${minutes}m`;
  return `${hours}h ${minutes}m`;
}

export function getDeadlineState(
  startedAt: string,
  deadline: string,
): DeadlineState {
  const start = new Date(startedAt).getTime();
  const end = new Date(deadline).getTime();
  const now = Date.now();

  const totalSpan = Math.max(end - start, 1);
  const elapsed = now - start;
  const percent = Math.max(0, (elapsed / totalSpan) * 100);

  if (now > end) {
    return {
      tier: "overdue",
      percent: 100,
      label: `Overdue by ${formatDuration(now - end)}`,
      color: TIER_COLOR.overdue,
    };
  }

  let tier: DeadlineTier = "far";
  if (percent >= 95) tier = "critical";
  else if (percent >= 80) tier = "close";
  else if (percent >= 60) tier = "approaching";

  return {
    tier,
    percent: Math.min(percent, 100),
    label: `Due in ${formatDuration(end - now)}`,
    color: TIER_COLOR[tier],
  };
}

// undefined locale = use the browser's own locale, so this automatically
// renders 24h clocks in Germany and 12h clocks in the US/Canada with no
// branching logic anywhere.
export function formatClockTime(iso: string): string {
  return new Date(iso).toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}
