"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Archive, ArchiveRestore, ArrowUpRight, BadgeCheck, Check, CheckCheck, ChevronsLeft, ListFilter, Mail, MailOpen, Megaphone, Pin, PinOff, Send,
} from "lucide-react";
import { useInbox, type InboxItem } from "../../hook/inbox/useInbox";
import { toFailure } from "../../lib/api/api-client";
import { useDropdown } from "./useDropdown";
import { useResizable } from "./useResizable";
import ResizeHandle from "./ResizeHandle";

type Props = {
  slug: string;
  inbox?: ReturnType<typeof useInbox>;
  docked: boolean; floatLeft: number; inset: boolean; clearMenuButton: boolean;
  pinned: boolean; onTogglePin: () => void; onClose: () => void;
  resize: ReturnType<typeof useResizable>;
};
type Tab = "all" | InboxItem["kind"];
const TABS: { id: Tab; label: string }[] = [{ id: "all", label: "All" }, { id: "chat", label: "Chat" }, { id: "alert", label: "Alerts" }, { id: "broadcast", label: "Broadcasts" }];
const GROUPS = ["Today", "Yesterday", "Earlier"] as const;

const dayDiff = (iso: string) => { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(iso); b.setHours(0, 0, 0, 0); return Math.round((a.getTime() - b.getTime()) / 864e5); };
const groupOf = (iso: string) => { const d = dayDiff(iso); return d <= 0 ? "Today" : d === 1 ? "Yesterday" : "Earlier"; };
function ago(iso: string) {
  const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000));
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = dayDiff(iso);
  return d === 1 ? "Yesterday" : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso));
}

const iconBtn = "flex h-8 w-8 items-center justify-center rounded-md text-[#8A8A8A] transition-colors duration-100 hover:bg-white/[0.08] hover:text-white";
const menuItem = "flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-[14px] text-[#D4D4D4] transition-colors duration-100 hover:bg-white/10 hover:text-white";
const smallBtn = "h-8 rounded-md border border-white/10 px-3 text-[13px] text-[#D4D4D4] transition-colors duration-100 hover:bg-white/10 hover:text-white";

function KindIcon({ item }: { item: InboxItem }) {
  if (item.kind === "chat") return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.10] text-[14px] font-medium text-white">{(Array.from(item.title.trim())[0] ?? "?").toUpperCase()}</span>;
  const Icon = item.kind === "alert" ? BadgeCheck : Megaphone;
  return <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[#9A9A9A]"><Icon size={17} strokeWidth={1.6} /></span>;
}

export default function InboxPanel({ slug, inbox: inboxProp, docked, floatLeft, inset, clearMenuButton, pinned, onTogglePin, onClose, resize }: Props) {
  const own = useInbox();
  const inbox = inboxProp ?? own;
  const [tab, setTab] = useState<Tab>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{ text: string; undo?: () => void } | null>(null);
  const filter = useDropdown();
  const { items, archived } = inbox;

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 4000); return () => clearTimeout(t); }, [toast]);

  const run = async (fn: () => Promise<unknown>, ok?: { text: string; undo?: () => void }) => {
    try { await fn(); if (ok) setToast(ok); } catch (e) { setToast({ text: toFailure(e).message }); }
  };

  const countOf = (k: Tab) => items.filter((i) => i.unread && (k === "all" || i.kind === k)).length;
  const visible = items.filter((i) => (tab === "all" || i.kind === tab) && (!unreadOnly || i.unread));

  const sendReply = async (i: InboxItem) => {
    const t = replyText.trim();
    if (!t || busy) return;
    setBusy(true);
    await run(() => inbox.reply(i, t), { text: `Reply sent to ${i.title}` });
    setBusy(false); setReplyId(null); setReplyText("");
  };

  const base = "panel-in fixed top-0 bottom-0 left-0 z-[55] flex w-[min(92vw,400px)] flex-col border-r border-white/10 bg-[#242424]";
  const dockedCls = "md:relative md:z-auto md:w-[var(--in-w)] md:shrink-0 md:border-r-0";
  const floatCls = inset ? "md:left-[var(--in-left)] md:top-12 md:bottom-12 md:w-[var(--in-w)] md:rounded-lg md:border" : "md:left-[var(--in-left)] md:w-[var(--in-w)] md:border-r-0";

  return (
    <section ref={resize.ref} aria-label="Inbox" style={{ "--in-w": `${resize.width}px`, "--in-left": `${floatLeft}px` } as React.CSSProperties} className={`${base} ${docked ? dockedCls : floatCls}`}>
      <div className={`flex h-12 shrink-0 items-center gap-0.5 pr-2 ${clearMenuButton ? "pl-12" : "pl-4"}`}>
        <h2 className="flex flex-1 items-center gap-2.5 text-[16px] font-semibold text-white">
          {archived ? "Archived" : "Inbox"}
          <span title={inbox.status === "live" ? "Live" : "Reconnecting"} className={`h-1.5 w-1.5 rounded-full ${inbox.status === "live" ? "bg-[#9DB07A]" : "bg-white/25"}`} />
        </h2>
        <button type="button" onClick={onTogglePin} aria-pressed={pinned} aria-label={pinned ? "Unpin inbox" : "Pin inbox"} title={pinned ? "Unpin" : "Pin to keep open"} className={`${iconBtn} ${pinned ? "text-white" : ""}`}>
          {pinned ? <PinOff size={16} strokeWidth={1.6} /> : <Pin size={16} strokeWidth={1.6} />}
        </button>
        <button type="button" onClick={onClose} aria-label="Close inbox" title="Close" className={iconBtn}><ChevronsLeft size={17} strokeWidth={1.6} /></button>
        <div ref={filter.ref} className="relative">
          <button type="button" onClick={() => filter.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={filter.open} aria-label="Inbox options" title="Options" className={`${iconBtn} ${unreadOnly || archived ? "text-white" : ""}`}><ListFilter size={16} strokeWidth={1.6} /></button>
          {filter.open && (
            <div role="menu" className="absolute right-0 top-full z-10 mt-1 w-60 rounded-xl border border-white/10 bg-[#191919] p-1.5">
              <button type="button" role="menuitemcheckbox" aria-checked={unreadOnly} onClick={() => setUnreadOnly((v) => !v)} className={menuItem}><span className="flex-1 text-left">Unread only</span>{unreadOnly && <Check size={15} />}</button>
              <button type="button" role="menuitemcheckbox" aria-checked={archived} onClick={() => inbox.setArchived(!archived)} className={menuItem}><span className="flex-1 text-left">Show archived</span>{archived && <Check size={15} />}</button>
              {!archived && (<><div className="my-1 h-px bg-white/[0.08]" /><button type="button" role="menuitem" onClick={() => { filter.setOpen(false); run(inbox.markAll, { text: "All marked as read" }); }} className={menuItem}><CheckCheck size={16} strokeWidth={1.6} className="text-[#8A8A8A]" /> Mark all as read</button></>)}
            </div>
          )}
        </div>
      </div>

      <div className="flex shrink-0 gap-0.5 overflow-x-auto px-3 pb-2.5" role="tablist">
        {TABS.map((t) => {
          const n = archived ? 0 : countOf(t.id);
          return (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2.5 text-[14px] font-medium transition-colors duration-100 ${tab === t.id ? "bg-white/10 text-white" : "text-[#8A8A8A] hover:text-white"}`}>
              {t.label}{n > 0 && <span className="tabular text-[12px] text-[#9A9A9A]">{n}</span>}
            </button>
          );
        })}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {inbox.loading ? (
          <div className="space-y-4 px-2 pt-3" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="flex gap-3"><span className="h-9 w-9 animate-pulse rounded-full bg-white/10" /><span className="h-12 flex-1 animate-pulse rounded bg-white/10" /></div>)}</div>
        ) : inbox.error ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center"><p className="text-[14px] text-[#B5B5B5]">{inbox.error}</p><button type="button" onClick={inbox.reload} className={smallBtn}>Try again</button></div>
        ) : visible.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#7E7E7E]"><Check size={28} strokeWidth={1.25} /><p className="text-[14.5px]">{archived ? "Nothing archived" : "You’re all caught up"}</p></div>
        ) : (
          GROUPS.map((g) => {
            const list = visible.filter((i) => groupOf(i.at) === g);
            if (!list.length) return null;
            return (
              <div key={g} className="mb-1">
                <p className="px-2 pb-1 pt-3 text-[12.5px] text-[#7E7E7E]">{g}</p>
                <ul className="space-y-px">
                  {list.map((item) => {
                    const canNote = item.source === "notification";
                    return (
                      <li key={item.id} className="group relative">
                        <div className="rounded-md px-2 py-2.5 transition-colors duration-100 hover:bg-white/[0.06]">
                          <div className="flex items-start gap-3">
                            <Link href={`/${slug}${item.path}`} onClick={() => inbox.markRead(item).catch(() => undefined)} className="flex min-w-0 flex-1 items-start gap-3">
                              <KindIcon item={item} />
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-2">
                                  <span className={`flex-1 truncate text-[14.5px] ${item.unread ? "font-semibold text-white" : "font-medium text-[#B5B5B5]"}`}>{item.title}</span>
                                  <span className="shrink-0 text-[12px] text-[#7E7E7E] transition-opacity duration-100 group-focus-within:opacity-0 group-hover:opacity-0" suppressHydrationWarning>{ago(item.at)}</span>
                                </span>
                                {item.sub && <span className="block truncate text-[12.5px] text-[#7E7E7E]">{item.sub}</span>}
                                <span className="mt-0.5 line-clamp-2 block text-[13.5px] leading-[19px] text-[#A8A8A8]">{item.body}</span>
                              </span>
                            </Link>
                            {item.unread && <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-white" aria-label="Unread" />}
                          </div>

                          {item.kind === "chat" && !archived && (replyId === item.id ? (
                            <form onSubmit={(e) => { e.preventDefault(); sendReply(item); }} className="ml-12 mt-2 flex gap-1.5">
                              <input autoFocus value={replyText} onChange={(e) => setReplyText(e.target.value)} onKeyDown={(e) => e.key === "Escape" && (setReplyId(null), setReplyText(""))} placeholder={`Reply to ${item.title}`} aria-label={`Reply to ${item.title}`} maxLength={1000}
                                className="h-9 min-w-0 flex-1 rounded-md border border-white/10 bg-white/[0.05] px-3 text-[14px] text-white outline-none placeholder:text-[#6F6F6F] focus:border-white/25" />
                              <button type="submit" disabled={!replyText.trim() || busy} aria-label="Send reply" className="flex h-9 w-9 items-center justify-center rounded-md bg-white text-[#191919] hover:opacity-90 disabled:opacity-40"><Send size={15} strokeWidth={2} /></button>
                            </form>
                          ) : (
                            <div className="ml-12 mt-1.5"><button type="button" onClick={() => { setReplyId(item.id); setReplyText(""); }} className={smallBtn}>Reply</button></div>
                          ))}

                          {item.needsAck && <div className="ml-12 mt-2"><button type="button" onClick={() => run(() => inbox.acknowledge(item), { text: "Acknowledged" })} className={smallBtn}>Got it</button></div>}
                        </div>

                        <div className="absolute right-2 top-2 flex items-center rounded-md border border-white/10 bg-[#2C2C2C] p-0.5 opacity-0 transition-opacity duration-100 focus-within:opacity-100 group-hover:opacity-100">
                          {archived ? (
                            <button type="button" onClick={() => run(() => inbox.restore(item), { text: "Restored" })} aria-label="Restore" title="Restore" className={iconBtn}><ArchiveRestore size={15} strokeWidth={1.6} /></button>
                          ) : (
                            <>
                              {item.unread && !item.needsAck && <button type="button" onClick={() => run(() => inbox.markRead(item))} aria-label="Mark as read" title="Mark as read" className={iconBtn}><MailOpen size={15} strokeWidth={1.6} /></button>}
                              {!item.unread && canNote && <button type="button" onClick={() => run(() => inbox.markUnread(item))} aria-label="Mark as unread" title="Mark as unread" className={iconBtn}><Mail size={15} strokeWidth={1.6} /></button>}
                              {canNote && <button type="button" onClick={() => run(() => inbox.archive(item), { text: "Archived", undo: () => run(() => inbox.restore(item)) })} aria-label="Archive" title="Archive" className={iconBtn}><Archive size={15} strokeWidth={1.6} /></button>}
                            </>
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })
        )}
      </div>

      {toast && (
        <div role="status" className="mx-2 mb-2 flex shrink-0 items-center gap-3 rounded-lg border border-white/10 bg-[#2C2C2C] px-3.5 py-2.5 text-[14px] text-white">
          <span className="flex-1">{toast.text}</span>
          {toast.undo && <button type="button" onClick={() => { toast.undo?.(); setToast(null); }} className="text-[#B5B5B5] underline underline-offset-2 hover:text-white">Undo</button>}
        </div>
      )}

      <div className="shrink-0 border-t border-white/[0.08] p-2">
        <Link href={`/${slug}/messenger`} className="flex h-9 items-center gap-2 rounded-md px-2.5 text-[14px] font-medium text-[#D4D4D4] transition-colors duration-100 hover:bg-white/[0.06] hover:text-white">
          <span className="flex-1">Open Messenger</span><ArrowUpRight size={16} strokeWidth={1.6} className="text-[#8A8A8A]" />
        </Link>
      </div>

      <ResizeHandle handle={resize.handleProps} dragging={resize.dragging} label="Resize inbox" showRest={!inset} />
    </section>
  );
}