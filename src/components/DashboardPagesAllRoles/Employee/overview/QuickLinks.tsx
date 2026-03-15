import Link from "next/link";
import { CheckSquare, Sun, TrendingUp, Activity } from "lucide-react";

const LINKS = [
  {
    label: "My Day",
    sub: "Start your focused work session",
    href: "/dashboard/my-day",
    icon: Sun,
    color: "#8b7cf6",
    bg: "#1e1640",
  },
  {
    label: "All Tasks",
    sub: "See every task assigned to you",
    href: "/dashboard/tasks",
    icon: CheckSquare,
    color: "#3aaa6e",
    bg: "#153a26",
  },
  {
    label: "Performance",
    sub: "Your score and progress",
    href: "/dashboard/performance",
    icon: TrendingUp,
    color: "#e8a020",
    bg: "#2a1f08",
  },
  {
    label: "Activity",
    sub: "Your daily logs",
    href: "/dashboard/activity",
    icon: Activity,
    color: "#555",
    bg: "#1e1e1e",
  },
];

export default function QuickLinks() {
  return (
    <div>
      <p
        className="text-[11px] font-medium uppercase tracking-widest mb-3"
        style={{ color: "#444" }}
      >
        Quick links
      </p>

      <div className="flex flex-col gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.label}
            href={link.href}
            className="flex items-center gap-3 px-4 py-3 rounded-xl transition-colors duration-150"
            style={{ background: "#242424" }}
            onMouseEnter={(e) => (e.currentTarget.style.background = "#272727")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "#242424")}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: link.bg }}
            >
              <link.icon size={14} style={{ color: link.color }} />
            </div>
            <div className="min-w-0">
              <p className="text-[13px] text-foreground">{link.label}</p>
              <p className="text-[11px] text-muted truncate">{link.sub}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
