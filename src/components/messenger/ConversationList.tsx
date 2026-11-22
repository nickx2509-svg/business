"use client";

import { useMemo } from "react";
import { BellOff, Megaphone, Pin, Plus, Search, UserRound, Users } from "lucide-react";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DIVIDER, MENU_ITEM, MENU_MUTED, MENU_PANEL } from "../layout/menuStyles";
import { ConvAvatar, shortAgo } from "./messengerUi";
import type { ConvRow } from "../../hook/messenger/useMessenger";

type Props = {
  convs: ConvRow[]; activeId: string | null; loading: boolean; query: string; onQuery: (q: string) => void;
  onSelect: (id: string) => void; onNew: (k: "dm" | "group" | "broadcast") => void; canBroadcast: boolean; live: boolean;
};

export default function ConversationList({ convs, activeId, loading, query, onQuery, onSelect, onNew, canBroadcast, live }: Props) {
  const menu = useDropdown();
  const q = query.trim().toLowerCase();
  const unreadTotal = convs.reduce((n, c) => n + (c.muted ? 0 : c.unread), 0);

  const sections = useMemo(() => {
    const list = convs.filter((c) => !q || `${c.title} ${c.lastText}`.toLowerCase().includes(q));
    const rest = list.filter((c) => !c.pinned);
    return [
      { title: "Pinned", items: list.filter((c) => c.pinned) },
      { title: "Broadcasts", items: rest.filter((c) => c.kind === "BROADCAST") },
      { title: "Groups", items: rest.filter((c) => c.kind === "GROUP") },
      { title: "Direct messages", items: rest.filter((c) => c.kind === "DM") },
    ].filter((s) => s.items.length);
  }, [convs, q]);

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-16 shrink-0 items-center gap-3 px-5">
        <h2 className="text-[22px] font-semibold tracking-tight text-fg">Messages</h2>
        {unreadTotal > 0 && <span className="tabular rounded-full bg-olive px-2 text-[13px] font-medium leading-6 text-app">{unreadTotal}</span>}
        <span title={live ? "Live" : "Reconnecting"} className={`h-2 w-2 rounded-full ${live ? "bg-olive" : "bg-line-strong"}`} />
        <div ref={menu.ref} className="relative ml-auto">
          <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menu.open} className="flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[15px] font-medium text-app hover:opacity-90">
            <Plus size={16} strokeWidth={2} /> New
          </button>
          {menu.open && (
            <div role="menu" className={`absolute right-0 top-full z-40 mt-2 w-60 ${MENU_PANEL}`}>
              <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); onNew("dm"); }} className={MENU_ITEM}><UserRound size={17} strokeWidth={1.5} className={MENU_MUTED} /> New message</button>
              <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); onNew("group"); }} className={MENU_ITEM}><Users size={17} strokeWidth={1.5} className={MENU_MUTED} /> New group</button>
              {canBroadcast && (<><div className={MENU_DIVIDER} /><button type="button" role="menuitem" onClick={() => { menu.setOpen(false); onNew("broadcast"); }} className={MENU_ITEM}><Megaphone size={17} strokeWidth={1.5} className={MENU_MUTED} /> New broadcast</button></>)}
            </div>
          )}
        </div>
      </div>

      <div className="relative shrink-0 px-5 pb-3">
        <Search size={17} strokeWidth={1.6} className="pointer-events-none absolute left-8 top-1/2 -translate-y-[70%] text-fg-muted" />
        <input value={query} onChange={(e) => onQuery(e.target.value)} placeholder="Search conversations" aria-label="Search conversations" className="h-11 w-full rounded-lg bg-inset pl-10 pr-3 text-[15px] text-fg outline-none placeholder:text-fg-disabled focus:ring-1 focus:ring-line-strong" />
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pb-4">
        {loading ? (
          <div className="space-y-4 px-5 pt-2" aria-busy="true">{Array.from({ length: 6 }).map((_, i) => <div key={i} className="flex items-center gap-3"><span className="h-11 w-11 animate-pulse rounded-full bg-active" /><span className="h-9 flex-1 animate-pulse rounded bg-active" /></div>)}</div>
        ) : sections.length === 0 ? (
          <p className="px-5 py-12 text-center text-[15px] text-fg-muted">{q ? "Nothing matches your search." : "No conversations yet. Use New to start one."}</p>
        ) : sections.map((s) => (
          <section key={s.title} aria-label={s.title}>
            <p className="px-5 pb-1.5 pt-5 text-[13.5px] font-medium text-fg-muted">{s.title}</p>
            <ul>
              {s.items.map((c) => {
                const on = c.id === activeId;
                const hot = c.unread > 0 && !c.muted;
                return (
                  <li key={c.id}>
                    <button type="button" onClick={() => onSelect(c.id)} aria-current={on ? "true" : undefined}
                      className={`relative flex w-full items-center gap-3.5 px-5 py-3 text-left transition-colors duration-100 ${on ? "bg-active" : "hover:bg-hover"}`}>
                      {on && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r bg-olive" />}
                      <ConvAvatar c={c} size={44} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className={`truncate text-[16px] ${hot ? "font-semibold" : "font-medium"} text-fg`}>{c.title}</span>
                          {c.muted && <BellOff size={13} strokeWidth={1.8} className="shrink-0 text-fg-muted" />}
                          {c.pinned && <Pin size={13} strokeWidth={1.8} className="shrink-0 text-fg-muted" />}
                          <span className="ml-auto shrink-0 text-[13px] text-fg-muted" suppressHydrationWarning>{shortAgo(c.lastAt)}</span>
                        </span>
                        <span className="mt-0.5 flex items-center gap-2">
                          <span className={`flex-1 truncate text-[14.5px] ${hot ? "text-fg-secondary" : "text-fg-muted"}`}>
                            {c.lastText ? (c.kind === "DM" ? c.lastText : `${c.lastSender.split(" ")[0]}: ${c.lastText}`) : "No messages yet"}
                          </span>
                          {c.unread > 0 && <span className={`tabular flex h-6 min-w-6 items-center justify-center rounded-full px-1.5 text-[13px] font-medium ${c.muted ? "bg-active text-fg-muted" : "bg-olive text-app"}`}>{c.unread > 99 ? "99+" : c.unread}</span>}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}