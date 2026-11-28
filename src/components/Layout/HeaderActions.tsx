"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { Building2, CheckSquare, ClipboardCheck, Columns3, FolderKanban, HelpCircle, LayoutDashboard, MoreHorizontal, Plus, Rows3, UserPlus, Video } from "lucide-react";
import NotificationBell from "../notifications/NotificationBell";
import AskArgus from "./AskArgus";
import { useDropdown } from "./useDropdown";
import { useViewPrefs } from "./viewPrefs";
import { MENU_DIVIDER, MENU_ITEM, MENU_LABEL, MENU_MUTED, MENU_PANEL } from "./menuStyles";
import { useMe } from "../../hook/auth/useAuth";
import { useRealtime } from "../../hook/messenger/useRealtime";
import { get } from "../../lib/api/api-client";

const btn = "flex h-10 items-center gap-2 rounded-xl px-3.5 text-[14px] font-medium text-[#9A9688] transition-colors duration-100 hover:bg-[#303030] hover:text-[#EDEBE6]";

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
  const view = useDropdown();
  const staff = role === "ADMIN" || role === "MANAGER";
  const isHome = path === `/${slug}`;
  const [waiting, setWaiting] = useState(0);

  const loadCount = useCallback(() => {
    if (!staff) return;
    get<{ counts: Record<string, number> }>("/api/tasks?tab=review").then((r) => setWaiting(r.counts.review ?? 0)).catch(() => undefined);
  }, [staff]);
  useEffect(() => { loadCount(); }, [loadCount]);
  const live = useRealtime({ "notification:new": loadCount, "notification:update": loadCount, "message:new": () => undefined }, loadCount);

  const items = [
    { label: "Task", href: `/${slug}/tasks?new=1`, I: CheckSquare, show: true },
    { label: "Project", href: `/${slug}/projects?new=1`, I: FolderKanban, show: staff },
    { label: "Meeting", href: `/${slug}/meetings`, I: Video, show: true },
    { label: "Department", href: `/${slug}/departments`, I: Building2, show: role === "ADMIN" },
    { label: "Invite people", href: `/${slug}/people?invite=1`, I: UserPlus, show: staff },
  ].filter((i) => i.show);

  return (
    <div className="flex items-center gap-1">
      <AskArgus />

      {staff && waiting > 0 && (
        <Link href={`/${slug}/tasks?filter=review`} className={btn} title={`${waiting} waiting for your approval`}>
          <ClipboardCheck size={18} /><span className="hidden lg:inline">Approvals</span>
          <span className="tabular rounded-md px-1.5 text-[12.5px] font-semibold text-[#1F1F1F]" style={{ background: "#C98D51" }}>{waiting > 99 ? "99+" : waiting}</span>
        </Link>
      )}

      <div ref={create.ref} className="relative">
        <button type="button" onClick={() => create.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={create.open} className={`${btn} ${create.open ? "!bg-[#303030] !text-[#EDEBE6]" : ""}`}><Plus size={18} /><span className="hidden lg:inline">New</span></button>
        {create.open && (
          <div role="menu" className={`absolute right-0 top-full z-50 mt-2 w-60 ${MENU_PANEL}`}>
            <p className={MENU_LABEL}>Create</p>
            {items.map(({ label, href, I }) => <Link key={label} href={href} role="menuitem" onClick={() => create.setOpen(false)} className={MENU_ITEM}><I size={18} className={MENU_MUTED} />{label}</Link>)}
          </div>
        )}
      </div>

      <NotificationBell slug={slug} />

      <div ref={view.ref} className="relative">
        <button type="button" onClick={() => view.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={view.open} aria-label="View options" className={`${btn} !px-2.5 ${view.open ? "!bg-[#303030] !text-[#EDEBE6]" : ""}`}><MoreHorizontal size={20} /></button>
        {view.open && (
          <div role="menu" className={`absolute right-0 top-full z-50 mt-2 w-72 ${MENU_PANEL}`}>
            {isHome && (
              <>
                <p className={MENU_LABEL}>Page</p>
                <button type="button" role="menuitem" onClick={() => { view.setOpen(false); router.push(`/${slug}?edit=1`); }} className={MENU_ITEM}><LayoutDashboard size={18} className={MENU_MUTED} /><span className="flex-1">Edit home page</span></button>
                <div className={MENU_DIVIDER} />
              </>
            )}
            <p className={MENU_LABEL}>View</p>
            <button type="button" role="menuitemcheckbox" aria-checked={prefs.compact} onClick={() => toggle("compact")} className={MENU_ITEM}><Rows3 size={18} className={MENU_MUTED} /><span className="flex-1">Compact mode</span><Switch on={prefs.compact} /></button>
            <button type="button" role="menuitemcheckbox" aria-checked={prefs.wide} onClick={() => toggle("wide")} className={MENU_ITEM}><Columns3 size={18} className={MENU_MUTED} /><span className="flex-1">Full width</span><Switch on={prefs.wide} /></button>
            <div className={MENU_DIVIDER} />
            <Link href={`/${slug}/help`} role="menuitem" onClick={() => view.setOpen(false)} className={MENU_ITEM}><HelpCircle size={18} className={MENU_MUTED} />Help and support</Link>
            <p className="flex items-center gap-2 px-3 pb-2 pt-1.5 text-[12.5px] text-[#7F7A69]"><i className="h-1.5 w-1.5 rounded-full" style={{ background: live === "live" ? "#70B8FE" : "#C98D51" }} />{live === "live" ? "Live updates on" : "Live updates off, refreshing"}</p>
          </div>
        )}
      </div>
    </div>
  );
}