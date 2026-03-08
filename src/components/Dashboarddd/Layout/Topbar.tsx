"use client";

import { Moon, Sun, Bell } from "lucide-react";
import { useTheme } from "next-themes";
import { usePathname } from "next/navigation";

export default function Topbar() {
  const { theme, setTheme } = useTheme();

  const pathName = usePathname();
  let title = "Dashboard";

  if (pathName.includes("task")) title = "Task";

  return (
    <header className="h-16 border-b border-border bg-card flex items-center justify-between px-6">
      {/* Page Title */}
      <h1 className="text-lg font-semibold">{title}</h1>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <button className="p-2 rounded-md hover:bg-sidebar transition">
          <Bell size={18} />
        </button>

        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-md hover:bg-sidebar transition"
        >
          {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        {/* Profile */}
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">
            N
          </div>
          <span className="text-sm">Nick</span>
        </div>
      </div>
    </header>
  );
}
