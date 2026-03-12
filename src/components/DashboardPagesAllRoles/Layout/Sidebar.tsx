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
  Bell,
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
        "relative flex flex-col h-screen bg-sidebar border-r border-[#484844] transition-all duration-300",
        isExpanded ? "w-[300px] min-w-[300px]" : "w-16 min-w-16",
      )}
    >
      {/* Logo + Toggle Row */}
      <div className="flex items-center justify-between px-4 h-[60px] border-b border-[#484844]">
        {isExpanded ? (
          <>
            <div className="flex items-center gap-3">
              <span className="text-[#FAF9F5] text-sm font-semibold tracking-wide">
                Execly
              </span>
            </div>
            <button
              onClick={() => setIsExpanded(false)}
              className="text-[#6B6B6B] hover:text-[#FAF9F5] hover:bg-[#141414] transition-all duration-150 p-1.5 rounded-md"
            >
              <PanelLeftClose size={15} />
            </button>
          </>
        ) : (
          <div className="flex items-center justify-center w-full">
            <div className="w-7 h-7 rounded-md bg-[#FAF9F5] flex items-center justify-center">
              <span className="text-[#1C1C1C] text-xs font-bold leading-none">
                E
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Collapsed — open toggle */}
      {!isExpanded && (
        <button
          onClick={() => setIsExpanded(true)}
          className="flex justify-center py-3 border-b border-[#484844] text-[#6B6B6B] hover:text-[#FAF9F5] hover:bg-[#141414] transition-all duration-150"
        >
          <PanelLeftOpen size={15} />
        </button>
      )}

      {/* Role Badge */}
      {isExpanded && (
        <div className="px-4 pt-5 pb-3">
          <span className="text-[#6B6B6B] text-[10px] font-medium tracking-[0.15em] uppercase">
            {role}
          </span>
        </div>
      )}

      {/* Navigation */}
      <nav
        className={cn(
          "flex-1 px-3 overflow-y-auto",
          isExpanded ? "pt-0" : "pt-4",
        )}
      >
        <div className="flex flex-col gap-0.5">
          {filteredLinks.map((item) => {
            const isActive =
              pathname === item.href || pathname.startsWith(item.href + "/");

            return (
              <Link
                key={item.label}
                href={item.href}
                title={!isExpanded ? item.label : undefined}
                className={cn(
                  "flex items-center rounded-lg text-[13px] transition-all duration-150",
                  isExpanded
                    ? "gap-3 px-3 py-2.5"
                    : "justify-center px-0 py-2.5",
                  isActive
                    ? "bg-[#141414] text-[#FAF9F5] font-medium"
                    : "text-[#6B6B6B] hover:bg-[#141414] hover:text-[#FAF9F5] font-normal",
                )}
              >
                <item.icon
                  size={16}
                  className={cn(
                    "shrink-0 transition-opacity",
                    isActive ? "opacity-100 text-[#FAF9F5]" : "opacity-60",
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

      {/* Footer */}
      <div className="p-3 border-t border-[#484844] flex flex-col gap-0.5">
        {/* Logout */}
        <button
          onClick={() => signOut()}
          className={cn(
            "flex items-center rounded-lg text-[13px] text-[#6B6B6B] hover:bg-red-500/10 hover:text-red-400 transition-all duration-150 w-full",
            isExpanded ? "gap-3 px-3 py-2.5" : "justify-center py-2.5",
          )}
        >
          <LogOut size={16} className="shrink-0" />
          {isExpanded && <span>Log out</span>}
        </button>
      </div>
    </aside>
  );
}
