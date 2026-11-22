"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Bell, CheckCheck } from "lucide-react";
import { useDropdown } from "../Layout/useDropdown";
import { useBell, type Note } from "../../hook/notifications/useNotifications";
import { CATEGORY_LABEL, CategoryIcon, ago } from "./notifUi";

export default function NotificationBell({ slug }: { slug: string }) {
  const bell = useBell();
  const menu = useDropdown();

  useEffect(() => {
    if (!menu.open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && menu.setOpen(false);
    document.addEventListener("keydown", esc);
    return () => document.removeEventListener("keydown", esc);
  }, [menu.open]); // eslint-disable-line react-hooks/exhaustive-deps

  const open = (n: Note) => { bell.markRead(n); menu.setOpen(false); };

  return (
    <div ref={menu.ref} className="relative">
      <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="dialog" aria-expanded={menu.open}
        aria-label={bell.unread ? `Notifications, ${bell.unread} unread` : "Notifications"} title="Notifications"
        className={`relative flex h-9 w-9 items-center justify-center rounded-lg text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg ${menu.open ? "bg-hover text-fg" : ""}`}>
        <Bell size={19} strokeWidth={1.6} />
        {bell.unread > 0 && (
          <span className="tabular absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-olive px-1 text-[11px] font-semibold leading-none text-app">
            {bell.unread > 9 ? "9+" : bell.unread}
          </span>
        )}
      </button>

      {menu.open && (
        <div role="dialog" aria-label="Notifications" className="absolute right-0 top-full z-50 mt-2 w-[min(94vw,420px)] overflow-hidden rounded-xl border border-line bg-raised shadow-pop">
          <div className="flex items-center gap-3 border-b border-line px-5 py-3.5">
            <h2 className="flex-1 text-[17px] font-semibold text-fg">Notifications</h2>
            {bell.unread > 0 && (
              <button type="button" onClick={bell.markAll} className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[14px] text-fg-secondary hover:bg-hover hover:text-fg">
                <CheckCheck size={15} strokeWidth={1.7} /> Mark all read
              </button>
            )}
          </div>

          <div className="max-h-[min(70vh,460px)] overflow-y-auto">
            {bell.loading ? (
              <div className="space-y-4 p-5" aria-busy="true">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="flex gap-3"><span className="h-10 w-10 animate-pulse rounded-lg bg-active" /><span className="h-11 flex-1 animate-pulse rounded bg-active" /></div>)}</div>
            ) : bell.error ? (
              <div className="px-5 py-10 text-center"><p className="text-[15px] text-fg-muted">{bell.error}</p><button type="button" onClick={bell.reload} className="mt-3 h-9 rounded-lg border border-line-strong px-4 text-[14px] text-fg hover:bg-hover">Try again</button></div>
            ) : bell.items.length === 0 ? (
              <div className="px-5 py-14 text-center"><p className="text-[16px] text-fg">Nothing new</p><p className="mt-1 text-[14.5px] text-fg-muted">Updates about your work will show up here.</p></div>
            ) : (
              <ul>
                {bell.items.map((n) => (
                  <li key={n.id}>
                    <Link href={`/${slug}${n.link}`} onClick={() => open(n)} className="relative flex gap-3.5 px-5 py-3.5 transition-colors duration-100 hover:bg-hover">
                      {n.unread && <span className="absolute inset-y-3 left-0 w-[3px] rounded-r bg-olive" />}
                      <CategoryIcon category={n.category} size={40} />
                      <span className="min-w-0 flex-1">
                        <span className={`block truncate text-[15.5px] ${n.unread ? "font-semibold text-fg" : "font-medium text-fg-secondary"}`}>{n.title}</span>
                        {n.body && <span className="mt-0.5 line-clamp-2 block text-[14px] leading-5 text-fg-muted">{n.body}</span>}
                        <span className="mt-1 block text-[13px] text-fg-muted" suppressHydrationWarning>{CATEGORY_LABEL[n.category]}{n.actor && ` · ${n.actor}`} · {ago(n.at)}</span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <Link href={`/${slug}/notifications`} onClick={() => menu.setOpen(false)} className="block border-t border-line px-5 py-3.5 text-center text-[15px] font-medium text-fg hover:bg-hover">
            See all notifications
          </Link>
        </div>
      )}
    </div>
  );
}