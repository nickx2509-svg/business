"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  LayoutDashboard,
  Users,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  BarChart2,
  Zap,
  Activity,
  CheckSquare,
  UserCircle2,
} from "lucide-react";

import { cn } from "@/lib/utils";

const ALL_LINKS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "My Day",
    href: "/dashboard/my-day",
    icon: Zap,
    roles: ["EMPLOYEE"],
  },
  {
    label: "Workforce",
    href: "/dashboard/workforce",
    icon: Users,
    roles: ["ADMIN"],
  },
  {
    label: "My Team",
    href: "/dashboard/team",
    icon: UserCircle2,
    roles: ["MANAGER"],
  },
  {
    label: "Tasks",
    href: "/dashboard/tasks",
    icon: CheckSquare,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Insights",
    href: "/dashboard/insights",
    icon: BarChart2,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Activity",
    href: "/dashboard/activity",
    icon: Activity,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
];

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(true);

  const filteredLinks = ALL_LINKS.filter((link) => link.roles.includes(role));

  return (
    <aside
      className={cn(
        "relative flex flex-col h-screen bg-sidebar border-r border-border transition-all duration-300",
        isExpanded ? "w-[240px]" : "w-[64px]",
      )}
    >
      {/* TOP BAR (Logo + Toggle) */}
      <div className="h-[60px] flex items-center px-3">
        {isExpanded && (
          <div className="text-[15px] font-semibold text-foreground tracking-tight">
            Linear
          </div>
        )}

        <div className="ml-auto">
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-muted hover:text-foreground hover:bg-white/5 transition-all duration-150 p-1.5 rounded-md"
          >
            {isExpanded ? (
              <PanelLeftClose size={16} />
            ) : (
              <PanelLeftOpen size={16} />
            )}
          </button>
        </div>
      </div>

      {/* ROLE */}
      {isExpanded && (
        <div className="px-4 pt-2 pb-3">
          <span className="text-muted text-[10px] font-medium tracking-[0.15em] uppercase">
            {role}
          </span>
        </div>
      )}

      {/* NAV */}
      <nav className="flex-1 px-2 overflow-y-auto">
        <div className="flex flex-col gap-1">
          {filteredLinks.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.label}
                href={item.href}
                title={!isExpanded ? item.label : undefined}
                className={cn(
                  "flex items-center rounded-xl text-[13px] transition-all duration-150",
                  isExpanded ? "gap-3 px-3 py-2.5" : "justify-center py-2.5",
                  isActive
                    ? "bg-white/5 text-foreground font-medium"
                    : "text-muted hover:bg-white/5 hover:text-foreground",
                )}
              >
                <item.icon
                  size={16}
                  className={cn(
                    "shrink-0 transition-all",
                    isActive ? "opacity-100" : "opacity-60",
                  )}
                />
                {isExpanded && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* FOOTER */}
      <div className="p-2 border-t border-border">
        <button
          onClick={() => signOut()}
          className={cn(
            "flex items-center rounded-xl text-[13px] text-muted hover:bg-red-500/10 hover:text-red-400 transition-all duration-150 w-full",
            isExpanded ? "gap-3 px-3 py-2.5" : "justify-center py-2.5",
          )}
        >
          <LogOut size={16} />
          {isExpanded && <span>Log out</span>}
        </button>
      </div>
    </aside>
  );
}
