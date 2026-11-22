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
};

const PLAN_LABEL: Record<string, string> = {
  FREE: "Free",
  PRO: "Pro",
  ENTERPRISE: "Enterprise",
};

const COLLAPSE_KEY = "argus-nav-collapsed";

/* Sidebar icon buttons */
const iconBtn =
  "relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg transition-colors duration-150";

const iconIdle =
  "text-[#E2E2E2] hover:bg-white/[0.08] hover:text-white";

/* Navigation rows */
const row =
  "flex h-[38px] w-full items-center gap-3 rounded-lg px-2.5 text-[14.5px] transition-colors duration-150";

const rowIdle =
  "font-medium text-[#E0E0E0] hover:bg-white/[0.07] hover:text-white";

const rowActive =
  "bg-white/[0.12] font-semibold text-white";

/* Workspace dropdown items */
const menuItem =
  "flex h-9 w-full items-center gap-3 rounded-lg px-2.5 text-[14px] font-medium text-[#E0E0E0] transition-colors duration-150 hover:bg-white/[0.08] hover:text-white";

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
    <div ref={ref} className="relative">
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
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.14] text-[12px] font-bold text-white">
          {initial}
        </span>

        <span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-white">
          {companyName}
          <span className="font-medium text-[#A0A0A0]">
            {" "}· {planLabel}
          </span>
        </span>

        <ChevronsUpDown
          size={17}
          strokeWidth={2.2}
          className="shrink-0 text-[#D4D4D4]"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute inset-x-0 bottom-full z-50 mb-1 rounded-xl border border-white/15 bg-[#2A2A2A] p-1"
        >
          <div className="px-2.5 py-2">
            <p className="truncate text-[14px] font-semibold text-white">
              {userName}
            </p>

            <p className="text-[12px] font-medium text-[#9E9E9E]">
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
            <Settings size={18} strokeWidth={2.2} className="text-[#DCDCDC]" />
            Settings
          </Link>

          <Link
            href={`/${slug}/settings?tab=billing`}
            role="menuitem"
            onClick={() => setOpen(false)}
            className={menuItem}
          >
            <CreditCard size={18} strokeWidth={2.2} className="text-[#DCDCDC]" />
            Plan &amp; billing
          </Link>

          <div className="my-1 h-px bg-white/10" />

          <button
            type="button"
            role="menuitem"
            onClick={() => signOut({ callbackUrl: "/auth/login" })}
            className={menuItem}
          >
            <LogOut size={18} strokeWidth={2.2} className="text-[#DCDCDC]" />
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
        className={`${row} ${active ? rowActive : rowIdle}`}
      >
        <Icon
          size={19}
          strokeWidth={2.2}
          className={`shrink-0 transition-colors ${
            active ? "text-white" : "text-[#DCDCDC]"
          }`}
        />

        <span className="flex-1 truncate">
          {label}
        </span>

        {badge ? (
          <span className="tabular rounded-full bg-white/[0.16] px-1.5 text-[11px] font-bold leading-[18px] text-white">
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
}: Props) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  /* Load saved collapsed groups */
  useEffect(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem(COLLAPSE_KEY) || "{}"
      );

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
      className="flex h-full min-h-0 flex-col"
      style={{ fontFamily: "var(--font-hanken), sans-serif" }}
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
            <Menu size={21} strokeWidth={2.2} />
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
            inboxOpen
              ? "bg-white/[0.12] text-white"
              : iconIdle
          }`}
        >
          <Inbox size={20} strokeWidth={2.2} />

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
          <SquarePen size={20} strokeWidth={2.2} />
        </Link>
      </div>

      {/* Perfectly Aligned & Heavy Weight Search Bar */}
      <div className="px-2.5 pb-3 pt-1">
        <button
          type="button"
          className="group flex h-10 w-full items-center gap-3 rounded-lg border border-white/[0.14] bg-gradient-to-r from-white/[0.06] to-white/[0.03] px-2.5 text-[14.5px] font-bold tracking-tight text-white shadow-sm transition-all duration-200 hover:border-white/30 hover:bg-white/[0.09] hover:shadow-md"
        >
          <Search
            size={18}
            strokeWidth={2.4}
            className="shrink-0 text-white transition-colors"
          />

          <span
            style={{ fontFamily: "var(--font-hanken), sans-serif" }}
            className="flex-1 text-left font-bold text-white"
          >
            Quick search...
          </span>

          <kbd className="flex items-center gap-0.5 rounded-md border border-white/10 bg-black/30 px-2 py-0.5 text-[11px] font-bold text-[#C5C5C5] shadow-inner group-hover:border-white/20 group-hover:text-white">
            <span className="text-[10px]">⌘</span>K
          </kbd>
        </button>
      </div>

      {/* Navigation */}
      <nav
        aria-label="Main"
        className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3"
      >
        {NAV_GROUPS.map((group) => {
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
              className={group.label ? "mt-5" : ""}
            >
              {/* Section headings: Work, Communication, Insights, etc. */}
              {group.label && (
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  aria-expanded={!collapsed[group.id]}
                  style={{ fontFamily: "var(--font-plus-jakarta), var(--font-inter), sans-serif" }}
                  className="group/label mb-1 flex h-7 w-full items-center gap-1 rounded-md px-2.5 text-left text-[12px] font-bold uppercase tracking-[0.09em] text-[#D8D8D8] transition-colors duration-150 hover:text-white"
                >
                  <span className="flex-1">
                    {group.label}
                  </span>

                  <ChevronDown
                    size={16}
                    strokeWidth={2.3}
                    className={`shrink-0 text-[#E0E0E0] opacity-75 transition-[opacity,transform] duration-150 group-hover/label:opacity-100 group-focus-visible/label:opacity-100 ${
                      collapsed[group.id] ? "-rotate-90" : ""
                    }`}
                  />
                </button>
              )}

              <ul className="space-y-0.5">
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