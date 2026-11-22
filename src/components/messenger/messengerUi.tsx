"use client";

import { Megaphone } from "lucide-react";
import { Avatar } from "../team/teamUi";
import type { ConvRow } from "../../hook/messenger/useMessenger";

export function ConvAvatar({ c, size = 44 }: { c: Pick<ConvRow, "kind" | "title" | "online">; size?: number }) {
  if (c.kind === "DM") return <Avatar name={c.title} size={size} online={c.online} />;
  return (
    <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-xl bg-sand text-olive">
      {c.kind === "BROADCAST" ? <Megaphone size={Math.round(size * 0.44)} strokeWidth={1.6} /> : <span style={{ fontSize: size * 0.42 }} className="font-semibold">{(Array.from(c.title.trim())[0] ?? "G").toUpperCase()}</span>}
    </span>
  );
}

const day0 = (ts: number) => { const d = new Date(ts); d.setHours(0, 0, 0, 0); return d.getTime(); };
export const clock = (iso: string) => new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date(iso));
export function dayLabel(iso: string) {
  const diff = Math.round((day0(Date.now()) - day0(new Date(iso).getTime())) / 86400000);
  if (diff === 0) return "Today";
  if (diff === 1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "short" }).format(new Date(iso));
}
export function shortAgo(iso: string | null) {
  if (!iso) return "";
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.round((day0(Date.now()) - day0(new Date(iso).getTime())) / 86400000);
  return d === 1 ? "Yesterday" : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
}