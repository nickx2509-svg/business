import type { Health } from "../../hook/projects/useProjects";

export const HEALTH: Record<Health, { label: string; cls: string; dot: string; bar: string }> = {
  AT_RISK: { label: "Needs attention", cls: "bg-clay-soft text-clay", dot: "bg-clay", bar: "bg-clay" },
  ON_TRACK: { label: "On track", cls: "bg-olive-soft text-olive", dot: "bg-olive", bar: "bg-olive" },
  PLANNING: { label: "Planning", cls: "bg-sand text-fg-secondary", dot: "bg-fg-muted", bar: "bg-fg-muted" },
  PAUSED: { label: "On hold", cls: "bg-sand text-fg-secondary", dot: "bg-fg-muted", bar: "bg-fg-muted" },
  DONE: { label: "Completed", cls: "bg-sand text-fg-secondary", dot: "bg-fg-muted", bar: "bg-fg-muted" },
};
export const HEALTH_ORDER: Health[] = ["AT_RISK", "ON_TRACK", "PLANNING", "PAUSED", "DONE"];
export const STATUS_LABEL: Record<string, string> = { PLANNING: "Planning", ACTIVE: "Active", ON_HOLD: "On hold", COMPLETED: "Completed" };

export function HealthTag({ h }: { h: Health }) {
  const m = HEALTH[h];
  return <span className={`inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-[14px] font-medium ${m.cls}`}><span className={`h-2 w-2 rounded-full ${m.dot}`} />{m.label}</span>;
}

export const fmtDate = (iso: string | null) => (iso ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "No date");
export const shortDate = (iso: string) => new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
export const toInput = (iso: string) => iso.slice(0, 10);

export function dueIn(iso: string, done = false) {
  if (done) return `Finished ${shortDate(iso)}`;
  const days = Math.round((new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "Due today";
  if (days === 1) return "Due tomorrow";
  if (days < 0) return `${-days} ${-days === 1 ? "day" : "days"} late`;
  if (days <= 14) return `Due in ${days} days`;
  return `Due ${shortDate(iso)}`;
}

export function Bar({ value, tone = "bg-olive", h = "h-2" }: { value: number; tone?: string; h?: string }) {
  return <span className={`block ${h} overflow-hidden rounded-full bg-active`}><span className={`block h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, value)}%` }} /></span>;
}