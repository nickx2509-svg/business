import { HL } from "../tasks/taskMarks";
import type { Health } from "../../hook/projects/useProjects";

export const HEALTH: Record<Health, { label: string; c: string }> = {
  AT_RISK: { label: "At risk", c: HL.rose }, ON_TRACK: { label: "On track", c: HL.blue }, PLANNING: { label: "Planned", c: "#8A8D91" },
  PAUSED: { label: "On hold", c: "#8A8D91" }, DONE: { label: "Completed", c: HL.gray },
};
export const HEALTH_ORDER: Health[] = ["AT_RISK", "ON_TRACK", "PLANNING", "PAUSED", "DONE"];
export const STATUS_LABEL: Record<string, string> = { PLANNING: "Planning", ACTIVE: "Active", ON_HOLD: "On hold", COMPLETED: "Completed" };

export const HealthMark = ({ h }: { h: Health }) => (
  <span className="inline-flex items-center gap-2 whitespace-nowrap text-[13.5px] text-fg"><i className="h-2 w-2 rounded-full" style={{ background: HEALTH[h].c }} />{HEALTH[h].label}</span>
);

export const fmtDate = (iso: string | null) => (iso ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "No date");
export const shortDate = (iso: string) => new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
export const toInput = (iso: string) => iso.slice(0, 10);

export function dueIn(iso: string) {
  const days = Math.round((new Date(iso).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "Due today";
  if (days < 0) return `${-days} ${-days === 1 ? "day" : "days"} late`;
  return days <= 14 ? `Due in ${days} days` : `Due ${shortDate(iso)}`;
}

export function Bar({ value, c = HL.blue }: { value: number; c?: string }) {
  return <span className="block h-1 overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${Math.min(100, value)}%`, background: c }} /></span>;
}