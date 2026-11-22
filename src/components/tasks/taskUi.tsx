import { Priority, Status } from "../../hook/useTask";
import { STATUS_META } from "./tasksData";

export const PRIORITY_LABEL: Record<Priority, string> = { URGENT: "Urgent", HIGH: "High", MEDIUM: "Medium", LOW: "Low" };

export function StatusTag({ status }: { status: Status }) {
  const m = STATUS_META[status];
  return (
    <span className={`inline-flex h-8 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-[14px] font-medium ${m.cls}`}>
      <span className={`h-2 w-2 rounded-full ${m.dot}`} /> {m.label}
    </span>
  );
}

export function PriorityText({ p }: { p: Priority }) {
  const hot = p === "URGENT" || p === "HIGH";
  return (
    <span className={`flex items-center gap-2 text-[16px] ${hot ? "font-medium text-clay" : "text-fg-secondary"}`}>
      <span className={`h-2 w-2 rounded-full ${p === "URGENT" ? "bg-clay" : p === "HIGH" ? "bg-clay/60" : p === "MEDIUM" ? "bg-fg-muted" : "bg-line-strong"}`} />
      {PRIORITY_LABEL[p]}
    </span>
  );
}

export function dueText(iso: string | null, now = Date.now()) {
  if (!iso) return "No date";
  const d = new Date(iso);
  const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date(now).setHours(0, 0, 0, 0)) / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days < 0) return `${-days} days late`;
  if (days < 7) return new Intl.DateTimeFormat(undefined, { weekday: "long" }).format(d);
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(d);
}

export function ago(iso: string) {
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
}

export const fmtSize = (b: number) => (b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`);