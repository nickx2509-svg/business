"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import {
  LayoutDashboard,
  Sun,
  CheckSquare,
  FolderKanban,
  TrendingUp,
  Bot,
  Activity,
  FileText,
  BarChart2,
  Inbox,
  UsersRound,
  Users,
  Network,
  UserPlus,
  Settings,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Keyboard,
  BookOpen,
  Shield,
  Smartphone,
  Building2,
  CreditCard,
  ArrowUpCircle,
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
    icon: Sun,
    roles: ["EMPLOYEE"],
  },
  {
    label: "Tasks",
    href: "/dashboard/tasks",
    icon: CheckSquare,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Projects",
    href: "/dashboard/projects",
    icon: FolderKanban,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Performance",
    href: "/dashboard/performance",
    icon: TrendingUp,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "AI Coach",
    href: "/dashboard/coach",
    icon: Bot,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Activity",
    href: "/dashboard/activity",
    icon: Activity,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Reports",
    href: "/dashboard/reports",
    icon: FileText,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
  {
    label: "Insights",
    href: "/dashboard/insights",
    icon: BarChart2,
    roles: ["ADMIN", "MANAGER"],
  },
  {
    label: "Requests",
    href: "/dashboard/requests",
    icon: Inbox,
    roles: ["MANAGER", "EMPLOYEE"],
  },
  {
    label: "My Team",
    href: "/dashboard/team",
    icon: UsersRound,
    roles: ["MANAGER"],
  },
  {
    label: "Employees",
    href: "/dashboard/employees",
    icon: Users,
    roles: ["ADMIN"],
  },
  { label: "Teams", href: "/dashboard/teams", icon: Network, roles: ["ADMIN"] },
  {
    label: "Invites",
    href: "/dashboard/invites",
    icon: UserPlus,
    roles: ["ADMIN"],
  },
  {
    label: "Settings",
    href: "/dashboard/settings",
    icon: Settings,
    roles: ["ADMIN", "MANAGER", "EMPLOYEE"],
  },
];

// role wise dropdown sections
const DROPDOWN_ITEMS: Record<
  string,
  { sections: { label: string; icon: any; href?: string; action?: string }[][] }
> = {
  ADMIN: {
    sections: [
      [
        { label: "Company", icon: Building2, href: "/dashboard/company" },
        { label: "Billing", icon: CreditCard, href: "/dashboard/billing" },
        {
          label: "Upgrade Plan",
          icon: ArrowUpCircle,
          href: "/dashboard/upgrade",
        },
      ],
      [{ label: "Settings", icon: Settings, href: "/dashboard/settings" }],
      [
        { label: "Shortcuts", icon: Keyboard, action: "shortcuts" },
        { label: "Learn More", icon: BookOpen, action: "learn" },
        { label: "Privacy", icon: Shield, action: "privacy" },
      ],
      [{ label: "Get App", icon: Smartphone, action: "app" }],
    ],
  },
  MANAGER: {
    sections: [
      [{ label: "Settings", icon: Settings, href: "/dashboard/settings" }],
      [
        { label: "Shortcuts", icon: Keyboard, action: "shortcuts" },
        { label: "Learn More", icon: BookOpen, action: "learn" },
        { label: "Privacy", icon: Shield, action: "privacy" },
      ],
      [{ label: "Get App", icon: Smartphone, action: "app" }],
    ],
  },
  EMPLOYEE: {
    sections: [
      [{ label: "Settings", icon: Settings, href: "/dashboard/settings" }],
      [
        { label: "Shortcuts", icon: Keyboard, action: "shortcuts" },
        { label: "Learn More", icon: BookOpen, action: "learn" },
        { label: "Privacy", icon: Shield, action: "privacy" },
      ],
      [{ label: "Get App", icon: Smartphone, action: "app" }],
    ],
  },
};

export default function Sidebar({ role }: { role: string }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [isExpanded, setIsExpanded] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const name = session?.user?.name || "User";
  const email = session?.user?.email || "";
  const firstLetter = name.charAt(0).toUpperCase();
  const filteredLinks = ALL_LINKS.filter((l) => l.roles.includes(role));
  const dropdownSections =
    DROPDOWN_ITEMS[role]?.sections ?? DROPDOWN_ITEMS.EMPLOYEE.sections;

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      )
        setOpenDropdown(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <aside
      className={cn(
        "relative flex flex-col h-screen border-r border-[#292929] transition-all duration-300 overflow-visible",
        isExpanded ? "w-[240px] bg-sidebar" : "w-[50px] bg-background",
      )}
    >
      {/* TOP BAR */}
      <div className="h-[60px] flex items-center px-3 shrink-0">
        {isExpanded && (
          <span className="text-[15px] font-semibold text-foreground tracking-tight">
            Workforce OS
          </span>
        )}
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="ml-auto p-1.5 rounded-md text-muted hover:text-foreground hover:bg-sidebar-hover transition-colors duration-150"
        >
          {isExpanded ? (
            <PanelLeftClose size={16} />
          ) : (
            <PanelLeftOpen size={16} />
          )}
        </button>
      </div>

      {/* NAV */}
      <nav className="flex-1 px-2 overflow-y-auto mt-3">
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
                  "flex items-center rounded-lg text-[14px] transition-colors duration-150",
                  isExpanded ? "gap-3 px-3 py-2" : "justify-center py-2",
                  isActive
                    ? "bg-sidebar-hover text-foreground font-medium"
                    : "text-foreground hover:bg-sidebar-hover hover:text-foreground",
                )}
              >
                <item.icon
                  size={15}
                  className={cn("shrink-0 text-foreground text-[12px]")}
                />
                {isExpanded && (
                  <span className="whitespace-nowrap">{item.label}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* BOTTOM PROFILE + DROPDOWN */}
      <div
        ref={dropdownRef}
        className="relative p-2 border-t border-[#292929] shrink-0"
      >
        {/* DROPDOWN */}
        {openDropdown && (
          <div
            className={cn(
              "absolute bottom-[68px] bg-dropdown rounded-xl border border-border shadow-xl overflow-hidden z-50",
              isExpanded ? "left-1 right-2" : "left-1 w-52",
            )}
          >
            {/* USER INFO */}
            <div className="px-3 py-3 relative after:absolute after:bottom-0 after:left-3 after:right-3 after:h-px after:bg-border">
              <p className="text-[13px] font-medium text-foreground">{name}</p>
              <p className="text-[11px] text-muted mt-0.5">{email}</p>
              <p className="text-[10px] text-muted mt-0.5 uppercase tracking-wider">
                {role}
              </p>
            </div>

            {/* ROLE-BASED SECTIONS */}
            {dropdownSections.map((section, si) => (
              <div
                key={si}
                className="p-1 relative after:absolute after:bottom-0 after:left-3 after:right-3 after:h-px after:bg-border"
              >
                {section.map((item) => {
                  if ("href" in item && item.href) {
                    return (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setOpenDropdown(false)}
                        className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-foreground rounded-lg hover:bg-sidebar-hover hover:text-foreground transition-colors duration-150"
                      >
                        <item.icon
                          size={14}
                          className="shrink-0 text-foreground"
                        />
                        {item.label}
                      </Link>
                    );
                  }
                  return (
                    <button
                      key={item.label}
                      onClick={() => setOpenDropdown(false)}
                      className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-foreground rounded-lg hover:bg-sidebar-hover hover:text-foreground transition-colors duration-150"
                    >
                      <item.icon
                        size={14}
                        className="shrink-0  text-foreground"
                      />
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}

            {/* LOGOUT — always last, always red hover */}
            <div className="p-1">
              <button
                onClick={() => signOut()}
                className="flex items-center gap-2.5 w-full px-3 py-2 text-[13px] text-foreground rounded-lg hover:bg-red-500/10 hover:text-red-400 transition-colors duration-150"
              >
                <LogOut size={14} className="shrink-0 opacity-60" />
                Log out
              </button>
            </div>
          </div>
        )}

        {/* AVATAR BUTTON */}
        <button
          onClick={() => setOpenDropdown(!openDropdown)}
          className={cn(
            "flex items-center w-full rounded-lg hover:bg-sidebar-hover transition-colors duration-150",
            isExpanded ? "gap-3 px-3 py-2" : "justify-center py-2",
          )}
        >
          <div className="w-8 h-8 rounded-full bg-primary text-background flex items-center justify-center text-sm font-semibold shrink-0">
            {firstLetter}
          </div>
          {isExpanded && (
            <div className="flex flex-col text-left flex-1 min-w-0">
              <span className="text-[13px] font-medium text-foreground truncate">
                {name}
              </span>
              <span className="text-[11px] text-muted truncate">{email}</span>
            </div>
          )}
        </button>
      </div>
    </aside>
  );
}
