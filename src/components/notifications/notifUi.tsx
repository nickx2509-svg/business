import { FolderKanban, ListChecks, Bell, UserRound, Users, type LucideIcon } from "lucide-react";

export const CATEGORY_LABEL: Record<string, string> = { tasks: "Tasks", projects: "Projects", teams: "Teams", people: "People", other: "Other" };
const ICON: Record<string, LucideIcon> = { tasks: ListChecks, projects: FolderKanban, teams: Users, people: UserRound, other: Bell };

export function CategoryIcon({ category, size = 40 }: { category: string; size?: number }) {
  const Icon = ICON[category] ?? Bell;
  return <span style={{ width: size, height: size }} className="flex shrink-0 items-center justify-center rounded-lg bg-sand text-olive"><Icon size={Math.round(size * 0.48)} strokeWidth={1.6} /></span>;
}

const d0 = (iso: string) => { const d = new Date(iso); d.setHours(0, 0, 0, 0); return d.getTime(); };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };

export function ago(iso: string) {
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "Just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} h ago`;
  const days = Math.round((today() - d0(iso)) / 864e5);
  if (days === 1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
}

export function dayGroup(iso: string) {
  const days = Math.round((today() - d0(iso)) / 864e5);
  if (days <= 0) return "Today";
  if (days === 1) return "Yesterday";
  return new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date(iso));
}