export type Health = "AT_RISK" | "ON_TRACK" | "PLANNING" | "PAUSED" | "DONE";

type Input = { status: string; startAt: Date; dueAt: Date; total: number; done: number; overdue: number };

export const progressOf = (total: number, done: number) => (total ? Math.round((done / total) * 100) : 0);

/* Percent of the planned time that has passed */
export function scheduleOf(startAt: Date, dueAt: Date, now = Date.now()) {
  const span = dueAt.getTime() - startAt.getTime();
  if (span <= 0) return 100;
  return Math.round((Math.min(Math.max(now - startAt.getTime(), 0), span) / span) * 100);
}

/* Calculated from the numbers. Nobody types it in. */
export function healthOf(p: Input, now = Date.now()): { health: Health; reason: string } {
  if (p.status === "COMPLETED") return { health: "DONE", reason: "" };
  if (p.status === "ON_HOLD") return { health: "PAUSED", reason: "" };
  if (p.status === "PLANNING" && p.startAt.getTime() > now) return { health: "PLANNING", reason: "" };
  if (p.dueAt.getTime() < now) return { health: "AT_RISK", reason: "Past its due date" };
  if (p.overdue > 0) return { health: "AT_RISK", reason: `${p.overdue} overdue ${p.overdue === 1 ? "task" : "tasks"}` };
  if (p.total > 0 && progressOf(p.total, p.done) < scheduleOf(p.startAt, p.dueAt, now) - 20) return { health: "AT_RISK", reason: "Work is behind schedule" };
  return { health: "ON_TRACK", reason: "" };
}