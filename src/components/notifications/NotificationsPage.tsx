"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, ArchiveRestore, CheckCheck, Mail, MailOpen, Search } from "lucide-react";
import { useFeed, type Note } from "../../hook/notifications/useNotifications";
import { toFailure } from "../../lib/api/api-client";
import { CATEGORY_LABEL, CategoryIcon, ago, dayGroup } from "./notifUi";

type Filter = "all" | "unread" | "archived";
const bulkBtn = "flex h-10 items-center gap-2 rounded-lg border border-line-strong px-4 text-[15px] text-fg hover:bg-hover";

export default function NotificationsPage({ slug }: { slug: string }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [category, setCategory] = useState("");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);

  useEffect(() => { const t = setTimeout(() => setQ(text.trim()), 250); return () => clearTimeout(t); }, [text]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);
  useEffect(() => setSel(new Set()), [filter, category, q]);

  const feed = useFeed({ filter, category, q });
  const archived = filter === "archived";

  const run = async (fn: () => Promise<unknown>, ok?: { text: string; undo?: () => void }) => {
    try { await fn(); if (ok) setToast(ok); } catch (e) { setToast({ text: toFailure(e).message }); }
  };

  const groups = useMemo(() => {
    const out: { label: string; items: Note[] }[] = [];
    for (const n of feed.items) {
      const label = dayGroup(n.at);
      const g = out[out.length - 1];
      if (g && g.label === label) g.items.push(n); else out.push({ label, items: [n] });
    }
    return out;
  }, [feed.items]);

  const toggle = (id: string) => setSel((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const ids = Array.from(sel);
  const allOn = feed.items.length > 0 && sel.size === feed.items.length;
  const unreadTotal = feed.counts.all ?? 0;

  const open = (n: Note) => { if (n.unread) feed.change([n.id], "read").catch(() => undefined); router.push(`/${slug}${n.link}`); };

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-tight text-fg">Notifications</h1>
          <p className="mt-1 text-[17px] text-fg-muted">{unreadTotal > 0 ? `${unreadTotal} unread` : "You are all caught up."}</p>
        </div>
        {!archived && unreadTotal > 0 && (
          <button type="button" onClick={() => run(() => feed.markAll(category || undefined), { text: "Marked as read" })} className={bulkBtn}><CheckCheck size={17} strokeWidth={1.7} /> Mark {category ? CATEGORY_LABEL[category].toLowerCase() : "all"} as read</button>
        )}
      </div>

      <div role="tablist" aria-label="Filter" className="flex gap-1 overflow-x-auto border-b border-line">
        {([["all", "All"], ["unread", "Unread"], ["archived", "Archived"]] as [Filter, string][]).map(([id, l]) => (
          <button key={id} type="button" role="tab" aria-selected={filter === id} onClick={() => setFilter(id)}
            className={`-mb-px flex h-12 shrink-0 items-center gap-2.5 border-b-2 px-4 text-[17px] ${filter === id ? "border-olive font-medium text-fg" : "border-transparent text-fg-muted hover:text-fg"}`}>
            {l}{id === "unread" && unreadTotal > 0 && <span className="tabular text-[15px] text-fg-muted">{unreadTotal}</span>}
          </button>
        ))}
      </div>

      <div className="my-5 flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">
          {["", ...feed.categories].map((c) => {
            const on = category === c;
            const n = c ? feed.counts[c] ?? 0 : 0;
            return (
              <button key={c || "all"} type="button" aria-pressed={on} onClick={() => setCategory(c)}
                className={`flex h-10 items-center gap-2 rounded-lg border px-4 text-[15px] ${on ? "border-olive bg-olive-soft text-fg" : "border-line text-fg-muted hover:text-fg"}`}>
                {c ? CATEGORY_LABEL[c] : "Everything"}{n > 0 && !archived && <span className="tabular text-[13px] text-olive">{n}</span>}
              </button>
            );
          })}
        </div>
        <div className="relative w-full sm:ml-auto sm:w-72">
          <Search size={17} strokeWidth={1.6} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search notifications" aria-label="Search notifications" className="h-11 w-full rounded-lg border border-line bg-transparent pl-10 pr-3 text-[16px] text-fg outline-none placeholder:text-fg-disabled focus:border-line-strong" />
        </div>
      </div>

      {sel.size > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-sand px-5 py-3">
          <span className="text-[16px] font-medium text-fg">{sel.size} selected</span>
          <span className="flex-1" />
          {!archived && <>
            <button type="button" onClick={() => run(() => feed.change(ids, "read")).then(() => setSel(new Set()))} className={bulkBtn}><MailOpen size={16} strokeWidth={1.7} /> Mark read</button>
            <button type="button" onClick={() => run(() => feed.change(ids, "unread")).then(() => setSel(new Set()))} className={bulkBtn}><Mail size={16} strokeWidth={1.7} /> Mark unread</button>
          </>}
          <button type="button" onClick={() => { const c = ids; run(() => feed.change(c, archived ? "restore" : "archive"), archived ? { text: "Restored" } : { text: `Archived ${c.length}`, undo: () => run(() => feed.change(c, "restore")) }); setSel(new Set()); }} className={bulkBtn}>
            {archived ? <ArchiveRestore size={16} strokeWidth={1.7} /> : <Archive size={16} strokeWidth={1.7} />} {archived ? "Restore" : "Archive"}
          </button>
        </div>
      )}

      <div className={`overflow-hidden rounded-2xl border border-line bg-surface transition-opacity ${feed.loading ? "opacity-60" : ""}`}>
        {feed.error ? (
          <div className="px-4 py-16 text-center"><p className="text-[17px] text-fg">Could not load notifications</p><p className="mt-1 text-[15px] text-fg-muted">{feed.error}</p><button type="button" onClick={feed.reload} className="mt-4 h-11 rounded-lg bg-fg px-5 text-[15px] font-medium text-app">Try again</button></div>
        ) : feed.loading && feed.items.length === 0 ? (
          <div className="space-y-5 p-6" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="flex gap-4"><span className="h-11 w-11 animate-pulse rounded-lg bg-active" /><span className="h-12 flex-1 animate-pulse rounded bg-active" /></div>)}</div>
        ) : feed.items.length === 0 ? (
          <div className="px-4 py-20 text-center">
            <p className="text-[19px] text-fg">{archived ? "Nothing archived" : q || category || filter === "unread" ? "Nothing matches" : "No notifications yet"}</p>
            <p className="mt-1.5 text-[16px] text-fg-muted">{q || category || filter === "unread" ? "Try a different filter." : "When something happens on your work, it appears here."}</p>
          </div>
        ) : (
          <>
            <label className="flex items-center gap-3 border-b border-line bg-inset/50 px-6 py-2.5 text-[14.5px] text-fg-muted">
              <input type="checkbox" checked={allOn} onChange={() => setSel(allOn ? new Set() : new Set(feed.items.map((i) => i.id)))} className="h-4 w-4 accent-[var(--olive)]" /> Select all shown
            </label>
            {groups.map((g) => (
              <section key={g.label} aria-label={g.label}>
                <h2 className="border-b border-line bg-inset/30 px-6 py-2 text-[14px] font-medium text-fg-muted" suppressHydrationWarning>{g.label}</h2>
                <ul className="divide-y divide-line">
                  {g.items.map((n) => (
                    <li key={n.id} className="group relative flex items-start gap-4 px-6 py-4 transition-colors duration-100 hover:bg-hover">
                      {n.unread && <span className="absolute inset-y-4 left-0 w-[3px] rounded-r bg-olive" />}
                      <input type="checkbox" checked={sel.has(n.id)} onChange={() => toggle(n.id)} aria-label={`Select ${n.title}`} className="mt-3 h-4 w-4 shrink-0 accent-[var(--olive)]" />
                      <button type="button" onClick={() => open(n)} className="flex min-w-0 flex-1 items-start gap-4 text-left">
                        <CategoryIcon category={n.category} size={44} />
                        <span className="min-w-0 flex-1">
                          <span className={`block text-[17px] ${n.unread ? "font-semibold text-fg" : "font-medium text-fg-secondary"}`}>{n.title}</span>
                          {n.body && <span className="mt-0.5 block text-[15.5px] leading-6 text-fg-muted">{n.body}</span>}
                          <span className="mt-1 block text-[14px] text-fg-muted">{CATEGORY_LABEL[n.category]}{n.actor && ` · ${n.actor}`}</span>
                        </span>
                        <span className="shrink-0 pt-1 text-[14px] text-fg-muted" suppressHydrationWarning>{ago(n.at)}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
            {feed.hasMore && (
              <div className="flex justify-center border-t border-line p-5">
                <button type="button" onClick={feed.loadMore} disabled={feed.more} className="h-11 rounded-lg border border-line-strong px-6 text-[15.5px] text-fg hover:bg-hover disabled:opacity-50">{feed.more ? "Loading…" : "Load older notifications"}</button>
              </div>
            )}
          </>
        )}
      </div>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[90] flex max-w-[90vw] -translate-x-1/2 items-center gap-4 rounded-lg bg-fg px-5 py-3 text-[16px] font-medium text-app">
          <span>{toast.text}</span>
          {toast.undo && <button type="button" onClick={() => { toast.undo?.(); setToast(null); }} className="underline underline-offset-2">Undo</button>}
        </div>
      )}
    </div>
  );
}