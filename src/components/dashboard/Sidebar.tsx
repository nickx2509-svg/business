"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import { useState, useEffect } from "react";
import {
  LayoutDashboard,
  Building2,
  Users,
  Settings,
  ChevronRight,
  ChevronDown,
  User,
  Lock,
  Palette,
  Globe,
  LogOut,
  Goal,
} from "lucide-react";

type NavItem = { label: string; href: string; icon: React.ReactNode };

const navItems: NavItem[] = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: <LayoutDashboard className="w-5 h-5" />,
  },
  {
    label: "Company",
    href: "/dashboard/company",
    icon: <Building2 className="w-5 h-5" />,
  },
  {
    label: "Users",
    href: "/dashboard/users",
    icon: <Users className="w-5 h-5" />,
  },
  {
    label: "Task",
    href: "/dashboard/task",
    icon: <Goal className="w-5 h-5" />,
  },
];

const settingsItems: NavItem[] = [
  {
    label: "Profile",
    href: "/dashboard/settings/profile",
    icon: <User className="w-4 h-4" />,
  },
  {
    label: "Security",
    href: "/dashboard/settings/security",
    icon: <Lock className="w-4 h-4" />,
  },
  {
    label: "Appearance",
    href: "/dashboard/settings/appearance",
    icon: <Palette className="w-4 h-4" />,
  },
  {
    label: "Language",
    href: "/dashboard/settings/language",
    icon: <Globe className="w-4 h-4" />,
  },
];

export default function Sidebar() {
  const pathname = usePathname();
  const [isExpanded, setIsExpanded] = useState(false);
  const [stars, setStars] = useState<React.CSSProperties[]>([]);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    setStars(
      Array.from({ length: 20 }, () => ({
        top: `${Math.random() * 100}%`,
        left: `${Math.random() * 100}%`,
        opacity: Math.random() * 0.3 + 0.1,
      })),
    );
  }, []);

  const isSettingsActive = pathname.startsWith("/dashboard/settings");

  return (
    <aside
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
      className={`fixed left-0 top-0 h-screen bg-black border-r border-gray-800 transition-all duration-300 ${isExpanded ? "w-64" : "w-20"} flex flex-col z-50 shadow-2xl overflow-hidden`}
    >
      {/* Stars */}
      <div className="absolute inset-0 pointer-events-none">
        {stars.map((style, i) => (
          <div
            key={i}
            className="absolute w-[2px] h-[2px] bg-white/30 rounded-full"
            style={style}
          />
        ))}
      </div>

      {/* Logo */}
      <div className="h-16 flex items-center px-5 border-b border-gray-800 relative z-10">
        <div className="w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
          <span className="text-white font-bold text-lg">AI</span>
        </div>
        <h1
          className={`text-white font-bold text-lg ml-3 whitespace-nowrap transition-all ${isExpanded ? "opacity-100" : "opacity-0 w-0"}`}
        >
          AI WORKFORCE
        </h1>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto scrollbar-hide relative z-10">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isActive ? "bg-white/5 text-white border border-white/10" : "text-gray-400 hover:text-white hover:bg-gray-900"} transform hover:scale-105`}
            >
              <div className="transform group-hover:rotate-12 transition-transform">
                {item.icon}
              </div>
              <span
                className={`text-sm font-medium transition-all ${isExpanded ? "opacity-100" : "opacity-0 w-0"}`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Settings Dropdown */}
        <div>
          <button
            onClick={() => setSettingsOpen(!settingsOpen)}
            className={`group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all ${isSettingsActive ? "bg-white/5 text-white border border-white/10" : "text-gray-400 hover:text-white hover:bg-gray-900"} transform hover:scale-105`}
          >
            <Settings className="w-5 h-5 transform group-hover:rotate-12 transition-transform" />
            <span
              className={`text-sm font-medium flex-1 text-left transition-all ${isExpanded ? "opacity-100" : "opacity-0 w-0"}`}
            >
              Settings
            </span>
            <ChevronDown
              className={`w-4 h-4 transition-all ${isExpanded ? "opacity-100" : "opacity-0 w-0"} ${settingsOpen ? "rotate-180" : ""}`}
            />
          </button>

          <div
            className={`overflow-hidden transition-all ${settingsOpen && isExpanded ? "max-h-48" : "max-h-0"}`}
          >
            <div className="pl-4 space-y-1 mt-1">
              {settingsItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all ${pathname === item.href ? "bg-white/5 text-white" : "text-gray-500 hover:text-white hover:bg-gray-900"}`}
                >
                  {item.icon}
                  <span className="text-xs font-medium">{item.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* Logout */}
      <div className="px-3 pb-6 border-t border-gray-800 pt-4 relative z-10">
        <button
          onClick={() => signOut({ callbackUrl: "/auth/login" })}
          className="group w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-red-500 hover:text-red-400 hover:bg-red-950/30 transition-all transform hover:scale-105"
        >
          <LogOut className="w-5 h-5 transform group-hover:rotate-12 transition-transform" />
          <span
            className={`text-sm font-medium transition-all ${isExpanded ? "opacity-100" : "opacity-0 w-0"}`}
          >
            Logout
          </span>
        </button>
      </div>

      {/* Indicator */}
      <div
        className={`absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-12 bg-gray-900 border border-gray-800 rounded-r-lg flex items-center justify-center transition-all ${isExpanded ? "opacity-0" : "opacity-100"}`}
      >
        <ChevronRight className="w-4 h-4 text-gray-500" />
      </div>
    </aside>
  );
}
