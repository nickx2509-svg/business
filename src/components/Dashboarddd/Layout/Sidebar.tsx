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
  ChevronLeft,
  ChevronRight,
  BarChart3,
  Zap,
  Clock,
  Target,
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
    icon: Users,
    roles: ["MANAGER"],
  },
  {
    label: "Tasks",
    href: "/dashboard/tasks",
    icon: Target,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Insights",
    href: "/dashboard/insights",
    icon: BarChart3,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Activity",
    href: "/dashboard/activity",
    icon: Clock,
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
        isExpanded ? "w-64" : "w-20",
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute right-0 translate-x-1/2 top-16 z-50 w-6 h-6 bg-card border border-border rounded-md flex items-center justify-center shadow-sm hover:bg-accent transition"
      >
        {isExpanded ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}
      </button>

      {/* Logo Section */}
      <div className="flex items-center px-6 h-20">
        <div className="min-w-10 h-10 rounded-lg border border-border flex items-center justify-center font-bold">
          T
        </div>

        {isExpanded && (
          <div className="ml-4 flex flex-col">
            <span className="font-bold text-lg tracking-tight">TITAN</span>
            <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground font-mono">
              {role}
            </span>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {filteredLinks.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-4 px-3 py-3 rounded-xl text-sm transition-all",
                isActive
                  ? "bg-primary/10 text-primary font-semibold"
                  : "text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              <item.icon
                size={20}
                className={cn(
                  "shrink-0",
                  isActive ? "text-primary" : "opacity-70",
                )}
              />

              {isExpanded && (
                <span className="whitespace-nowrap">{item.label}</span>
              )}

              {isActive && (
                <div className="absolute left-0 w-1 h-6 bg-primary rounded-r-full" />
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-border">
        <button
          onClick={() => signOut()}
          className={cn(
            "flex items-center gap-4 px-3 py-3 rounded-xl text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-all w-full",
            !isExpanded && "justify-center",
          )}
        >
          <LogOut size={20} />

          {isExpanded && <span className="text-sm font-semibold">Log out</span>}
        </button>
      </div>
    </aside>
  );
}
