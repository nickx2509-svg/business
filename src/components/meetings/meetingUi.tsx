import type { Kind } from "../../hook/meetings/useMeetings";

export const KIND_LABEL: Record<Kind, string> = { MEETING: "Meeting", HUDDLE: "Huddle", VERIFICATION: "Verification review" };

export function KindTag({ kind }: { kind: Kind }) {
  return <span className={`inline-flex h-7 items-center rounded-md px-2.5 text-[13.5px] font-medium ${kind === "VERIFICATION" ? "bg-olive-soft text-olive" : "bg-sand text-fg-secondary"}`}>{KIND_LABEL[kind]}</span>;
}

export const clock = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
const d0 = (ms: number) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function dayLabel(iso: string) {
  const diff = Math.round((d0(new Date(iso).getTime()) - d0(Date.now())) / 864e5);
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short" }).format(new Date(iso));
}

export function startsIn(iso: string) {
  const m = Math.max(0, Math.round((new Date(iso).getTime() - Date.now()) / 60000));
  if (m < 1) return "Starting now";
  if (m < 60) return `In ${m} min`;
  const h = Math.floor(m / 60);
  return h < 24 ? `In ${h} h` : `In ${Math.floor(h / 24)} days`;
}

export const mmss = (s: number) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;