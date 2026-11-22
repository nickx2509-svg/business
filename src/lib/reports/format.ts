import type { Cell, ColType } from "./reports.registry";

export function safeTz(v: unknown) {
  if (typeof v === "string" && v.length < 60) {
    try { new Intl.DateTimeFormat("en", { timeZone: v }); return v; } catch { /* fall through */ }
  }
  return "UTC";
}

const dayFmt = (tz: string) => new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: tz });
const timeFmt = (tz: string) => new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: tz });

/* One function turns a value into the text every format shows */
export function fmt(v: Cell, type: ColType, tz: string): string {
  if (v === null || v === undefined) return "";
  if (v instanceof Date) {
    if (type === "date") return dayFmt("UTC").format(v); // due dates are calendar dates, not moments
    if (type === "day") return dayFmt(tz).format(v);
    return timeFmt(tz).format(v);
  }
  return String(v);
}

/* A moment becomes the calendar date it was in the viewer's time zone, so Excel gets a real date */
export function localDay(d: Date, tz: string) {
  const s = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  return new Date(`${s}T12:00:00Z`);
}