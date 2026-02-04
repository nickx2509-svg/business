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
} from "lucide-react";

const navItems = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Company", href: "/dashboard/company", icon: Building2 },
  { label: "Users", href: "/dashboard/users", icon: Users },
];

export default function Sidebar({
  expanded,
  setExpanded,
}: {
  expanded: boolean;
  setExpanded: (v: boolean) => void;
}) {
  const pathname = usePathname();

  return (
    <aside
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      className={`h-screen transition-all duration-300 border-r border-[var(--border-subtle)]
        ${expanded ? "w-64" : "w-20"}
        bg-[var(--background-secondary)] flex flex-col`}
    >
      {/* Logo */}
      <div className="h-16 flex items-center px-4 gap-3 border-b border-[var(--border-subtle)]">
        <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-sm font-bold">
          AI
        </div>
        {expanded && <span className="font-semibold">AI WORKFORCE</span>}
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-2 space-y-1">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          const Icon = item.icon;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg transition-colors
                ${
                  active
                    ? "bg-white/10 text-white"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`}
            >
              <Icon className="w-5 h-5" />
              {expanded && (
                <span className="text-sm font-medium">{item.label}</span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="p-2 border-t border-[var(--border-subtle)]">
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-red-400 hover:bg-red-500/10"
        >
          <LogOut className="w-5 h-5" />
          {expanded && <span className="text-sm">Logout</span>}
        </button>
      </div>
    </aside>
  );
}
