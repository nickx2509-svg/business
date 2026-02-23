"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  LogOut,
  ChevronLeft,
  Menu,
  Plus,
  BarChart3,
  Zap,
  Clock,
  CreditCard,
  UserCircle,
  Target,
} from "lucide-react";
import { cn } from "@/lib/utils";

// 1. Define the Master Link List
const ALL_LINKS = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: LayoutDashboard,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  { label: "My Day", href: "/dashboard", icon: Zap, roles: ["EMPLOYEE"] }, // Shared route, different label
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
    icon: Building2,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Insights",
    href: "/dashboard/insights",
    icon: BarChart3,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "AI Coach",
    href: "/dashboard/coach",
    icon: Target,
    roles: ["EMPLOYEE"],
  },
  {
    label: "Performance",
    href: "/dashboard/performance",
    icon: BarChart3,
    roles: ["EMPLOYEE"],
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: Clock,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Activity",
    href: "/dashboard/activity",
    icon: Clock,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Billing",
    href: "/dashboard/billing",
    icon: CreditCard,
    roles: ["ADMIN"],
  },
  {
    label: "Profile",
    href: "/dashboard/profile",
    icon: UserCircle,
    roles: ["EMPLOYEE"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
];

export default function Sidebar({ role = "ADMIN" }: { role: string }) {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(true);

  // 2. Filter links based on the user role
  const filteredLinks = ALL_LINKS.filter((link) => link.roles.includes(role));

  return (
    <aside
      className={cn(
        "fixed left-0 top-0 h-screen bg-black border-r border-zinc-900 transition-all duration-300 ease-in-out flex flex-col z-40",
        isExpanded ? "w-64" : "w-20",
      )}
    >
      {/* Toggle Button */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="absolute -right-3 top-8 z-50 w-6 h-6 bg-black text-white rounded-full flex items-center justify-center border border-zinc-800 hover:border-zinc-500 transition-all shadow-lg"
      >
        {isExpanded ? (
          <ChevronLeft className="w-4 h-4" />
        ) : (
          <Menu className="w-3 h-3" />
        )}
      </button>

      {/* Logo Section */}
      <div className="pt-8 px-6 mb-8 flex items-center gap-4">
        <div className="min-w-10 h-10 rounded-full bg-white flex items-center justify-center text-black font-black text-sm">
          X
        </div>
        {isExpanded && (
          <div className="flex flex-col">
            <span className="font-bold text-white text-base tracking-tighter">
              TITAN_OS
            </span>
            <span className="text-[10px] text-zinc-500 font-mono tracking-widest uppercase">
              {role} MODE
            </span>
          </div>
        )}
      </div>

      {/* Action Button - Only show Plus for Admin/Manager */}
      {(role === "ADMIN" || role === "MANAGER") && (
        <div className="px-4 mb-4">
          <button
            className={cn(
              "flex items-center justify-center gap-3 bg-white hover:bg-zinc-200 text-black rounded-full transition-all h-12 w-full",
              !isExpanded && "w-12 px-0",
            )}
          >
            <Plus className="w-5 h-5 stroke-[3px]" />
            {isExpanded && (
              <span className="text-sm font-bold tracking-tight">DEPLOY</span>
            )}
          </button>
        </div>
      )}

      {/* Dynamic Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto no-scrollbar">
        {filteredLinks.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                "group flex items-center gap-4 px-3 py-3 rounded-xl transition-all duration-200",
                isActive
                  ? "bg-white/[0.05] text-white border border-white/10"
                  : "text-zinc-500 hover:text-zinc-200 hover:bg-white/[0.02]",
              )}
            >
              <Icon
                className={cn(
                  "w-5 h-5 min-w-5",
                  isActive ? "text-white" : "group-hover:text-zinc-200",
                )}
              />
              {isExpanded && (
                <span className="text-[14px] font-medium tracking-tight whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-zinc-900 mt-auto">
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className={cn(
            "flex items-center gap-4 px-3 py-3 rounded-xl text-zinc-500 hover:text-red-400 hover:bg-red-500/5 transition-all w-full",
            !isExpanded && "justify-center",
          )}
        >
          <LogOut className="w-5 h-5 min-w-5" />
          {isExpanded && (
            <span className="text-[13px] font-semibold">Terminate</span>
          )}
        </button>
      </div>
    </aside>
  );
}
