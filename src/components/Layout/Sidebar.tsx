"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  FolderKanban,
  Settings2,
  CheckSquare,
  Sparkles,
  BarCh,
  Sparklesart3,
  Table,
} from "lucide-react";

type Props = {
  role: string;
  userName: string;
  collapsed: boolean;
  setCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
};

export default function Sidebar({
  role,
  userName,
  collapsed,
  setCollapsed,
}: Props) {
  const pathname = usePathname();
  const name = userName || "NAMAN";

  useEffect(() => {
    const handleShortcut = (e: KeyboardEvent) => {
      if (e.metaKey && e.key === ".") {
        e.preventDefault();

        setCollapsed((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleShortcut);

    return () => {
      window.removeEventListener("keydown", handleShortcut);
    };
  }, []);

  /* =========================
     NAVIGATION
  ========================== */

  const NavItems = [
    {
      title: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },

    {
      title: "Work-Board",
      href: "/dashboard/work-board",
      icon: CheckSquare,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },

    {
      title: "People",
      href: "/dashboard/people",
      icon: Users,
      roles: ["ADMIN", "MANAGER"],
    },

    {
      title: "All-Teams",
      href: "/dashboard/all-teams",
      icon: FolderKanban,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },

    {
      title: "All-Projects",
      href: "/dashboard/all-projects",
      icon: Users,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },
    {
      title: "All-Report",
      href: "/dashboard/all-reports",
      icon: FolderKanban,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },
    {
      title: "All-Departments",
      href: "/dashboard/all-departments",
      icon: Table,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },
    {
      title: "AI Chatbot",
      href: "/dashboard/ai-chatbot",
      icon: Sparkles,
      roles: ["ADMIN", "EMPLOYEE", "MANAGER"],
    },
  ];

  const filteredNavItems = NavItems.filter((item) =>
    item.roles.includes(role.toUpperCase()),
  );

  return (
    <aside
      style={{
        width: collapsed ? "82px" : "260px",
      }}
      className="
      fixed 
      left-0
      top-0
        h-screen
        surface-sidebar
        border-r
        border-default
        transition-all
        duration-300
        flex
        flex-col
        flex-shrink-0
      "
    >
      {/* =========================
          TOP
      ========================== */}

      {/* TOP */}
      <div
        className={`
    flex
    items-center
    ${collapsed ? "justify-center" : "justify-between"}
    px-5
    py-5
  `}
      >
        {/* LOGO */}
        <div className="relative group">
          <button
            onClick={() => {
              if (collapsed) {
                setCollapsed(false);
              }
            }}
            className="
        relative
        flex
        items-center
        gap-3
        cursor-pointer
      "
          >
            {/* LOGO */}
            <Image
              src="/Logo.svg"
              alt="Logo"
              width={34}
              height={34}
              className="
          shrink-0
          transition-all
          duration-300
          group-hover:opacity-70
        "
            />

            {/* TITLE */}
            {!collapsed && (
              <h2 className="font-mono text-white text-lg">Argus</h2>
            )}

            {/* SMALL ICON WHEN CLOSED */}
            {collapsed && (
              <div
                className="
            absolute
            -right-2
            -bottom-1
            opacity-0
            group-hover:opacity-100
            transition-all
            duration-200
          "
              >
                <Image src="/sidebar.svg" alt="Toggle" width={14} height={14} />
              </div>
            )}
          </button>

          {/* TOOLTIP WHEN CLOSED */}
          {collapsed && (
            <div
              className="
          absolute
          left-12
          top-1/2
          -translate-y-1/2
          opacity-0
          group-hover:opacity-100
          pointer-events-none
          transition-all
          duration-200
          bg-[#111]
          text-white
          text-xs
          px-3
          py-2
          rounded-lg
          whitespace-nowrap
          border
          border-white/10
          shadow-lg
          flex
          items-center
          gap-3
          z-50
        "
            >
              <span>Open sidebar</span>

              <kbd
                className="
            text-[10px]
            px-1.5
            py-0.5
            rounded
            bg-white/10
            border
            border-white/10
          "
              >
                ⌘ .
              </kbd>
            </div>
          )}

          {/* TOOLTIP WHEN OPEN */}
          {!collapsed && (
            <div
              className="
          absolute
          left-0
          top-14
          opacity-0
          group-hover:opacity-100
          pointer-events-none
          transition-all
          duration-200
          bg-[#111]
          text-white
          text-xs
          px-3
          py-2
          rounded-lg
          whitespace-nowrap
          border
          border-white/10
          shadow-lg
          flex
          items-center
          gap-3
          z-50
        "
            >
              <span>Close sidebar</span>

              <kbd
                className="
            text-[10px]
            px-1.5
            py-0.5
            rounded
            bg-white/10
            border
            border-white/10
          "
              >
                ⌘ .
              </kbd>
            </div>
          )}
        </div>

        {/* TOGGLE BUTTON */}
        {!collapsed && (
          <button
            onClick={() => setCollapsed(true)}
            className="
        p-2
        rounded-lg
        hover:bg-[#171714]
        transition-all
        duration-200
      "
          >
            <Image src="/sidebar.svg" alt="Toggle" width={16} height={16} />
          </button>
        )}
      </div>

      {/* =========================
          NAVIGATION
      ========================== */}

      <nav className="flex flex-col gap-1 px-3 py-2">
        {filteredNavItems.map((item) => {
          const Icon = item.icon;

          const active = pathname === item.href;

          return (
            <Link
              key={item.title}
              href={item.href}
              className={`
                flex
                items-center
                gap-3
                px-3.5
                py-2.5
                rounded-xl
                text-sm
                transition-all
                duration-200

                ${
                  active
                    ? "bg-[#171714] text-white"
                    : "text-[#B5B2AC] hover:bg-[#171714]"
                }
              `}
            >
              <Icon size={18} />

              {!collapsed && <span>{item.title}</span>}
            </Link>
          );
        })}
      </nav>

      {/* PUSH BOTTOM */}
      <div className="flex-1" />

      {/* SMALL DIVIDER */}
      <div className="px-4 pb-3">
        <div className="h-px w-full bg-white/10" />
      </div>

      {/* =========================
          PROFILE
      ========================== */}

      <div className="p-3">
        <button
          className="
            w-full
            flex
            items-center
            gap-3
            px-3
            py-3
            rounded-xl
            hover:bg-[#171714]
            transition-all
            duration-200
          "
        >
          {/* AVATAR */}
          <div
            className="
              w-9
              h-9
              rounded-full
              bg-[#252525]
              flex
              items-center
              justify-center
              text-sm
              font-medium
              text-white
              shrink-0
            "
          >
            {name.charAt(0)}
          </div>

          {!collapsed && (
            <div className="flex flex-col items-start">
              <span className="text-sm font-heading text-white">{name}</span>

              <span className="text-xs text-[#B5B2AC] font-mono">{role}</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
