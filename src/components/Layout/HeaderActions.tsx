"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { ClipboardCheck, Columns3, HelpCircle, LayoutDashboard, MoreHorizontal, Plus, Rows3, CheckSquare, FolderKanban, Building2, UserPlus, Video } from "lucide-react";
import NotificationBell from "../notifications/NotificationBell";
import { useDropdown } from "./useDropdown";
import { useViewPrefs } from "./viewPrefs";
import { MENU_DIVIDER, MENU_ITEM, MENU_LABEL, MENU_MUTED, MENU_PANEL } from "./menuStyles";
import { useMe } from "../../hook/auth/useAuth";
import { useRealtime } from "../../hook/messenger/useRealtime";
import { get } from "../../lib/api/api-client";

const trigger = "flex h-10 items-center gap-2 rounded-lg px-3 text-[15px] font-semibold text-[#7F7A69] transition-colors duration-100 hover:bg-[#303030] hover:text-[#EDEBE6]";

/* Custom Create Button Style */
const createTrigger = "flex h-9 items-center gap-1.5 rounded-lg px-2.5 bg-[#EFEFEF] text-[15.5px] font-bold text-[#191919] transition-colors duration-100 hover:bg-[#D7D7D7]";

function Switch({ on }: { on: boolean }) {
  return <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-[#70B8FE]" : "bg-[#4F4F4F]"}`}><span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${on ? "left-[18px]" : "left-0.5"}`} /></span>;
}

export default function HeaderActions({ detail = false }: { detail?: boolean }) {
  void detail;
  const { role } = useMe();
  const { workspace: slug } = useParams<{ workspace: string }>();
  const path = usePathname();
  const router = useRouter();
  const { prefs, toggle } = useViewPrefs();
  const create = useDropdown();
  const more = useDropdown();
  const staff = role === "ADMIN" || role === "MANAGER";
  const isHome = path === `/${slug}`;
  const [waiting, setWaiting] = useState(0);

  const loadCount = useCallback(() => {
    if (!staff) return;
    get<{ counts: Record<string, number> }>("/api/tasks?tab=review").then((r) => setWaiting(r.counts.review ?? 0)).catch(() => undefined);
  }, [staff]);
  useEffect(() => { loadCount(); }, [loadCount]);
  useRealtime({ "notification:new": loadCount as never, "notification:update": loadCount as never }, loadCount);

  const items = [
    { label: "New task", href: `/${slug}/tasks?new=1`, I: CheckSquare, show: true },
    { label: "New project", href: `/${slug}/projects?new=1`, I: FolderKanban, show: staff },
    { label: "New meeting", href: `/${slug}/meetings`, I: Video, show: true },
    { label: "New department", href: `/${slug}/departments`, I: Building2, show: role === "ADMIN" },
    { label: "Invite people", href: `/${slug}/people?invite=1`, I: UserPlus, show: staff },
  ].filter((i) => i.show);

  return (
    <div className="flex items-center gap-1.5">
      {staff && waiting > 0 && (
        <Link href={`/${slug}/tasks?filter=review`} className={trigger}>
          <ClipboardCheck size={18} strokeWidth={2} /> Pending approval <span className="tabular rounded-md px-1.5 text-[13px] font-semibold text-[#1F1F1F]" style={{ background: "#C98D51" }}>{waiting}</span>
        </Link>
      )}

      {/* Create Menu Dropdown */}
      <div ref={create.ref} className="relative">
        <button
          type="button"
          onClick={() => create.setOpen((v) => !v)}
          aria-haspopup="menu"
          aria-expanded={create.open}
          style={{ fontFamily: "var(--font-hanken), sans-serif" }}
          className={`${createTrigger} ${create.open ? "!bg-[#D7D7D7]" : ""}`}
        >
          <Plus size={18} strokeWidth={2.4} /> Create
        </button>
        {create.open && (
          <div 
            role="menu" 
            style={{ fontFamily: "var(--font-hanken), sans-serif" }}
            className={`absolute right-0 top-full z-50 mt-2 w-48 p-1 ${MENU_PANEL}`}
          >
            {items.map(({ label, href, I }) => (
              <Link 
                key={label} 
                href={href} 
                role="menuitem" 
                onClick={() => create.setOpen(false)} 
                className={`${MENU_ITEM} text-[15px] font-bold`}
              >
                <I size={18} strokeWidth={2.2} className={MENU_MUTED} />
                {label}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* More Options Dropdown */}
      <div ref={more.ref} className="relative">
        <button 
          type="button" 
          onClick={() => more.setOpen((v) => !v)} 
          aria-haspopup="menu" 
          aria-expanded={more.open} 
          aria-label="More options" 
          className={`${trigger} !px-2.5 ${more.open ? "bg-[#303030] text-[#EDEBE6]" : ""}`}
        >
          <MoreHorizontal size={20} strokeWidth={2.2} />
        </button>
        {more.open && (
          <div 
            role="menu" 
            style={{ fontFamily: "var(--font-hanken), sans-serif" }}
            className={`absolute right-0 top-full z-50 mt-2 w-56 p-1 ${MENU_PANEL}`}
          >
            {isHome && (
              <>
                <p className={`${MENU_LABEL} text-[11px] font-bold tracking-wider`}>Page</p>
                <button type="button" role="menuitem" onClick={() => { more.setOpen(false); router.push(`/${slug}?edit=1`); }} className={`${MENU_ITEM} text-[15px] font-bold`}>
                  <LayoutDashboard size={18} strokeWidth={2.2} className={MENU_MUTED} />
                  <span className="flex-1">Edit home page</span>
                </button>
                <div className={MENU_DIVIDER} />
              </>
            )}
            <p className={`${MENU_LABEL} text-[11px] font-bold tracking-wider`}>View</p>
            <button type="button" role="menuitemcheckbox" aria-checked={prefs.compact} onClick={() => toggle("compact")} className={`${MENU_ITEM} text-[15px] font-bold`}>
              <Rows3 size={18} strokeWidth={2.2} className={MENU_MUTED} />
              <span className="flex-1">Compact mode</span>
              <Switch on={prefs.compact} />
            </button>
            <button type="button" role="menuitemcheckbox" aria-checked={prefs.wide} onClick={() => toggle("wide")} className={`${MENU_ITEM} text-[15px] font-bold`}>
              <Columns3 size={18} strokeWidth={2.2} className={MENU_MUTED} />
              <span className="flex-1">Full width</span>
              <Switch on={prefs.wide} />
            </button>
            <div className={MENU_DIVIDER} />
            <Link href={`/${slug}/help`} role="menuitem" onClick={() => more.setOpen(false)} className={`${MENU_ITEM} text-[15px] font-bold`}>
              <HelpCircle size={18} strokeWidth={2.2} className={MENU_MUTED} />
              Help and support
            </Link>
          </div>
        )}
      </div>

      <NotificationBell slug={slug} />
    </div>
  );
}