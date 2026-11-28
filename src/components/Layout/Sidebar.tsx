"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import {
  ChevronDown,
  ChevronsUpDown,
  CreditCard,
  Inbox,
  LogOut,
  Menu,
  Search,
  Settings,
  SquarePen,
} from "lucide-react";
import { NAV_GROUPS, isActivePath, type NavItem, type Role } from "./nav";
import { useDropdown } from "./useDropdown";
import PinnedProjects from "./PinnedProjects";

type Props = {
  slug: string;
  companyName: string;
  userName: string;
  role: Role;
  plan?: string;
  unread: number;
  inboxOpen: boolean;
  onInbox: () => void;
  mode: "pinned" | "peek";
  onToggle: () => void;
  onSearch: () => void;
};

const PLAN_LABEL: Record<string, string> = {
  FREE: "Free",
  PRO: "Pro",
  ENTERPRISE: "Enterprise",
};

const COLLAPSE_KEY = "argus-nav-collapsed";

/* Shared Hanken Font Style */
const hankenFont = {
  fontFamily: "var(--font-hanken), sans-serif",
};

/* Sidebar icon buttons */
const iconBtn =
  "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150";

const iconIdle =
  "text-[#E2E2E2] hover:bg-white/[0.08] hover:text-white";

/* Navigation rows (Heavy weight) */
const row =
  "flex h-[38px] w-full items-center gap-3 rounded-lg px-2.5 text-[14.5px] tracking-tight transition-colors duration-150";

const rowIdle =
  "font-semibold text-[#E5E5E5] hover:bg-white/[0.07] hover:text-white";

const rowActive =
  "bg-white/[0.13] font-bold text-white shadow-xs";

/* Workspace dropdown items */
const menuItem =
  "flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[14px] font-semibold text-[#E5E5E5] transition-colors duration-150 hover:bg-white/[0.08] hover:text-white";

const allowed = (items: NavItem[], role: Role) =>
  items.filter((i) => !i.roles || (role && i.roles.includes(role)));

/* ---------- Workspace menu ---------- */

function WorkspaceMenu({
  slug,
  companyName,
  userName,
  role,
  plan,
}: Pick<Props, "slug" | "companyName" | "userName" | "role" | "plan">) {
  const { open, setOpen, ref } = useDropdown();

  const roleLabel = role
    ? role.charAt(0) + role.slice(1).toLowerCase()
    : "Member";

  const planLabel = PLAN_LABEL[plan ?? "FREE"] ?? "Free";
  const initial = (Array.from(companyName.trim())[0] ?? "A").toUpperCase();

  return (
    <div ref={ref} className="relative" style={hankenFont}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        title={companyName}
        className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors duration-150 hover:bg-white/[0.07] ${
          open ? "bg-white/[0.07]" : ""
        }`}
      >
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.16] text-[12px] font-extrabold text-white">
          {initial}
        </span>

        <span className="min-w-0 flex-1 truncate text-[14.5px] font-bold tracking-tight text-white">
          {companyName}
          <span className="font-semibold text-[#A8A8A8]">
            {" "}· {planLabel}
          </span>
        </span>

        <ChevronsUpDown
          size={17}
          strokeWidth={2.4}
          className="shrink-0 text-[#D4D4D4]"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute inset-x-0 bottom-full z-50 mb-1.5 rounded-xl border border-white/15 bg-[#2A2A2A] p-1 shadow-xl"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-[14.5px] font-bold text-white">
              {userName}
            </p>

            <p className="text-[12px] font-semibold text-[#A3A3A3]">
              {roleLabel} · {planLabel} plan
            </p>
          </div>

          <div className="my-1 h-px bg-white/10" />

          <Link
            href={`/${slug}/settings`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <Settings size={18} strokeWidth={2.3} className="text-[#DCDCDC]" />
            Settings
          </Link>

          <Link
            href={`/${slug}/settings?tab=billing`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <CreditCard size={18} strokeWidth={2.3} className="text-[#DCDCDC]" />
            Plan &amp; billing
          </Link>

          <div className="my-1 h-px bg-white/10" />

          <button
            type="button"
            role="menuitem"
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className={menuItem}
          >
            <LogOut size={18} strokeWidth={2.3} className="text-[#DCDCDC]" />
            Sign out
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- Navigation row ---------- */

function NavRow({
  item,
  slug,
  active,
}: {
  item: NavItem;
  slug: string;
  active: boolean;
}) {
  const { label, path, icon: Icon, badge } = item;

  return (
    <li>
      <Link
        href={`/${slug}${path}`}
        aria-current={active ? "page" : undefined}
        style={hankenFont}
        className={`${row} ${active ? rowActive : rowIdle}`}
      >
        <Icon
          size={19}
          strokeWidth={active ? 2.5 : 2.3}
          className={`shrink-0 transition-colors ${
            active ? "text-white" : "text-[#E0E0E0]"
          }`}
        />

        <span className="flex-1 truncate">{label}</span>

        {badge ? (
          <span className="tabular rounded-full bg-white/[0.18] px-1.5 text-[11px] font-extrabold leading-[18px] text-white">
            {badge > 99 ? "99+" : badge}
          </span>
        ) : null}
      </Link>
    </li>
  );
}

/* ---------- Sidebar body ---------- */

export default function SidebarContent({
  slug,
  companyName,
  userName,
  role,
  plan,
  unread,
  inboxOpen,
  onInbox,
  mode,
  onToggle,
  onSearch,
}: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  /* Load saved collapsed groups */
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(COLLAPSE_KEY) || "{}");
      if (saved && typeof saved === "object") {
        setCollapsed(saved);
      }
    } catch {}
  }, []);

  const toggleGroup = (id: string) =>
    setCollapsed((cur) => {
      const next = { ...cur, [id]: !cur[id] };
      try {
        localStorage.setItem(COLLAPSE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });

  return (
    <div
      className="flex h-full min-h-0 flex-col font-semibold antialiased"
      style={hankenFont}
    >
      {/* Top actions */}
      <div className="flex h-12 shrink-0 items-center gap-1 px-2.5">
        {mode === "pinned" && (
          <button
            type="button"
            onClick={onToggle}
            aria-label="Close sidebar"
            title="Close sidebar"
            className={`${iconBtn} ${iconIdle}`}
          >
            <Menu size={21} strokeWidth={2.4} />
          </button>
        )}

        <div className="flex-1" />

        <button
          type="button"
          data-inbox-toggle
          onClick={onInbox}
          aria-label="Inbox"
          title="Inbox"
          aria-pressed={inboxOpen}
          className={`${iconBtn} ${
            inboxOpen ? "bg-white/[0.14] text-white" : iconIdle
          }`}
        >
          <Inbox size={20} strokeWidth={2.4} />

          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full border-2 border-[#202020] bg-white" />
          )}
        </button>

        <Link
          href={`/${slug}/tasks?new=1`}
          aria-label="New task"
          title="New task"
          className={`${iconBtn} ${iconIdle}`}
        >
          <SquarePen size={20} strokeWidth={2.4} />
        </Link>
      </div>

      {/* Clean & Clear Quick Search Bar */}
      <div className="px-2.5 pb-4 pt-1">
        <button
          type="button"
          onClick={onSearch}
          style={hankenFont}
          className="group flex h-10 w-full items-center gap-3 rounded-lg bg-white/[0.06] px-3 text-[14.5px] font-bold tracking-tight text-white transition-all duration-150 hover:bg-white/[0.09]"
        >
          <Search
            size={18}
            strokeWidth={2.5}
            className="shrink-0 text-white/90 transition-colors group-hover:text-white"
          />

          <span className="flex-1 text-left font-bold text-white/90 group-hover:text-white">
            Quick search...
          </span>

          <kbd className="flex items-center gap-0.5 rounded-md bg-black/40 px-2 py-0.5 text-[11px] font-extrabold text-[#CFCFCF] shadow-inner">
            <span className="text-[10px]">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main"
        className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-4"
        style={hankenFont}
      >
        {/* Pinned Projects Section with Clear Bottom Underline/Divider */}
        <div className="mb-4 border-b border-white/[0.08] pb-3.5">
          <PinnedProjects slug={slug} />
        </div>

        {/* Navigation Groups */}
        {NAV_GROUPS.map((group, idx) => {
          const items = allowed(group.items, role);
          if (items.length === 0) return null;

          const hasActive = items.some((i) =>
            isActivePath(pathname, slug, i.path)
          );

          const open =
            !group.label || !collapsed[group.id] || hasActive;

          const shown = open
            ? items
            : items.filter((i) =>
                isActivePath(pathname, slug, i.path)
              );

          return (
            <section
              key={group.id}
              aria-label={group.label ?? "Main"}
              className={group.label ? "mt-5" : idx === 0 ? "mt-1" : ""}
            >
              {group.label && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={!collapsed[group.id]}
                  style={hankenFont}
                  className="group/label mb-1.5 flex h-7 w-full items-center gap-1 rounded-md px-2.5 text-left text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#D8D8D8] transition-colors duration-150 hover:text-white"
                >
                  <span className="flex-1">{group.label}</span>

                  <ChevronDown
                    size={16}
                    strokeWidth={2.5}
                    className={`shrink-0 text-[#E0E0E0] opacity-80 transition-[opacity,transform] duration-150 ${
                      collapsed[group.id] ? "-rotate-90" : ""
                    }`}
                  />
                </button>
              )}

              <ul className="space-y-1">
                {shown.map((item) => (
                  <NavRow
                    key={item.label}
                    item={item}
                    slug={slug}
                    active={isActivePath(pathname, slug, item.path)}
                  />
                ))}
              </ul>
            </section>
          );
        })}
      </nav>

      {/* Workspace menu */}
      <div className="shrink-0 border-t border-white/[0.10] p-2">
        <WorkspaceMenu
          slug={slug}
          companyName={companyName}
          userName={userName}
          role={role}
          plan={plan}
        />
      </div>
    </div>
  );
}