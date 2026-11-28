"use client";

import { useEffect, useState, useRef, useLayoutEffect } from "react";
import Link from "next/link";
import {
  Archive,
  ArchiveRestore,
  ArrowUpRight,
  BadgeCheck,
  Check,
  CheckCheck,
  ChevronsLeft,
  ListFilter,
  Mail,
  MailOpen,
  Megaphone,
  Pin,
  PinOff,
  Send,
  X,
} from "lucide-react";
import { useInbox, type InboxItem } from "../../hook/inbox/useInbox";
import { toFailure } from "../../lib/api/api-client";
import { useDropdown } from "./useDropdown";
import { useResizable } from "./useResizable";
import ResizeHandle from "./ResizeHandle";

type Props = {
  slug: string;
  inbox: ReturnType<typeof useInbox>;
  docked: boolean;
  floatLeft: number;
  inset: boolean;
  clearMenuButton: boolean;
  pinned: boolean;
  onTogglePin: () => void;
  onClose: () => void;
  resize: ReturnType<typeof useResizable>;
};

type Tab = "all" | InboxItem["kind"];

const TABS: { id: Tab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "chat", label: "Chat" },
  { id: "alert", label: "Alerts" },
  { id: "broadcast", label: "Broadcasts" },
];

const GROUPS = ["Today", "Yesterday", "Earlier"] as const;

/* Shared Hanken Font Style */
const hankenFont = {
  fontFamily: "var(--font-hanken), sans-serif",
};

const dayDiff = (iso: string) => {
  const a = new Date();
  a.setHours(0, 0, 0, 0);
  const b = new Date(iso);
  b.setHours(0, 0, 0, 0);
  return Math.round((a.getTime() - b.getTime()) / 864e5);
};

const groupOf = (iso: string) => {
  const d = dayDiff(iso);
  return d <= 0 ? "Today" : d === 1 ? "Yesterday" : "Earlier";
};

function ago(iso: string) {
  const m = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000)
  );
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = dayDiff(iso);
  return d === 1
    ? "Yesterday"
    : new Intl.DateTimeFormat(undefined, {
        day: "numeric",
        month: "short",
      }).format(new Date(iso));
}

const iconBtn =
  "flex h-9 w-9 items-center justify-center rounded-lg text-[#C5C5C5] transition-colors duration-150 hover:bg-white/[0.08] hover:text-white";

const menuItem =
  "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-semibold text-[#E5E5E5] transition-colors duration-150 hover:bg-white/[0.08] hover:text-white";

const smallBtn =
  "h-8 rounded-lg border border-white/15 bg-white/[0.04] px-3 text-[13px] font-semibold text-[#E5E5E5] transition-colors duration-150 hover:bg-white/[0.10] hover:text-white";

function KindIcon({ item }: { item: InboxItem }) {
  if (item.kind === "chat")
    return (
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.12] text-[14px] font-extrabold text-white">
        {(Array.from(item.title.trim())[0] ?? "?").toUpperCase()}
      </span>
    );
  const Icon = item.kind === "alert" ? BadgeCheck : Megaphone;
  return (
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[#A8A8A8]">
      <Icon size={17} strokeWidth={2.2} />
    </span>
  );
}

/* Sliding Tabs Component with clean transparent wrapper and only active pill background */
function InboxSlidingTabs({
  items,
  value,
  onChange,
  label,
}: {
  items: { id: Tab; label: string; count?: number }[];
  value: Tab;
  onChange: (v: Tab) => void;
  label: string;
}) {
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const box = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ x: number; w: number } | null>(null);
  const [ready, setReady] = useState(false);

  const measure = () => {
    const el = refs.current[value];
    if (el) setPos({ x: el.offsetLeft, w: el.offsetWidth });
  };

  useLayoutEffect(measure, [value, items.length]);
  useEffect(() => {
    const r = requestAnimationFrame(() => setReady(true));
    return () => cancelAnimationFrame(r);
  }, []);

  useEffect(() => {
    if (!box.current || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  return (
    <div
      ref={box}
      role="tablist"
      aria-label={label}
      className="relative inline-flex w-full rounded-xl bg-transparent p-1"
    >
      {pos && (
        <span
          aria-hidden="true"
          className="absolute bottom-1 top-1 rounded-lg bg-white/[0.14] shadow-xs"
          style={{
            width: pos.w,
            transform: `translateX(${pos.x}px)`,
            transition: ready
              ? "transform .28s cubic-bezier(.4,0,.2,1), width .28s cubic-bezier(.4,0,.2,1)"
              : "none",
          }}
        />
      )}
      {items.map((it) => {
        const on = it.id === value;
        return (
          <button
            key={it.id}
            ref={(el) => {
              refs.current[it.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={on}
            onClick={() => onChange(it.id)}
            className={`relative z-10 flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-[13.5px] font-bold tracking-tight transition-colors duration-150 ${
              on ? "text-white" : "text-[#A8A8A8] hover:text-white"
            }`}
          >
            {it.label}
            {it.count !== undefined && it.count > 0 && (
              <span className="tabular rounded-full bg-white/25 px-1.5 text-[11px] font-extrabold text-white">
                {it.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export default function InboxPanel({
  slug,
  inbox,
  docked,
  floatLeft,
  inset,
  clearMenuButton,
  pinned,
  onTogglePin,
  onClose,
  resize,
}: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [replyId, setReplyId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<{
    text: string;
    undo?: () => void;
  } | null>(null);
  const filter = useDropdown();
  const { items, archived } = inbox;

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const run = async (
    fn: () => Promise<unknown>,
    ok?: { text: string; undo?: () => void }
  ) => {
    try {
      await fn();
      if (ok) setToast(ok);
    } catch (e) {
      setToast({ text: toFailure(e).message });
    }
  };

  const countOf = (k: Tab) =>
    items.filter((i) => i.unread && (k === "all" || i.kind === k)).length;
  const visible = items.filter(
    (i) => (tab === "all" || i.kind === tab) && (!unreadOnly || i.unread)
  );

  const sendReply = async (i: InboxItem) => {
    const t = replyText.trim();
    if (!t || busy) return;
    setBusy(true);
    try {
      await inbox.reply(i, t);
      setToast({ text: `Reply sent to ${i.title}` });
      setReplyId(null);
      setReplyText("");
    } catch (e) {
      setToast({ text: toFailure(e).message });
    } finally {
      setBusy(false);
    }
  };

  const [dismissBusy, setDismissBusy] = useState<string | null>(null);
  const dismissChat = async (item: InboxItem) => {
    if (dismissBusy || busy) return;
    setDismissBusy(item.id);
    try {
      const receipt = await inbox.dismiss(item);
      if (replyId === item.id) {
        setReplyId(null);
        setReplyText("");
      }
      setToast({
        text: "Removed from Inbox",
        undo: () => { void run(() => inbox.undoDismiss(item, receipt), { text: "Restored to Inbox" }); },
      });
    } catch (e) {
      setToast({ text: toFailure(e).message });
    } finally {
      setDismissBusy(null);
    }
  };

  const base =
    "panel-in fixed top-0 bottom-0 left-0 z-[55] flex w-[min(92vw,400px)] flex-col border-r border-white/[0.10] bg-[#212121] font-semibold antialiased shadow-2xl";
  const dockedCls = "md:relative md:z-auto md:w-[var(--in-w)] md:shrink-0 md:border-r-0";
  const floatCls = inset
    ? "md:left-[var(--in-left)] md:top-3 md:bottom-3 md:w-[var(--in-w)] md:rounded-xl md:border md:border-white/15"
    : "md:left-[var(--in-left)] md:w-[var(--in-w)] md:border-r-0";

  const tabItemsWithCounts = TABS.map((t) => ({
    id: t.id,
    label: t.label,
    count: archived ? 0 : countOf(t.id),
  }));

  return (
    <section
      ref={resize.ref}
      aria-label="Inbox"
      style={
        {
          "--in-w": `${resize.width}px`,
          "--in-left": `${floatLeft}px`,
          ...hankenFont,
        } as React.CSSProperties
      }
      className={`${base} ${docked ? dockedCls : floatCls}`}
    >
      {/* Header */}
      <div
        className={`flex h-12 shrink-0 items-center gap-1 pr-2.5 ${
          clearMenuButton ? "pl-2" : "pl-3.5"
        }`}
      >
        <h2 className="flex flex-1 items-center gap-2.5 text-[15.5px] font-bold tracking-tight text-white">
          {archived ? "Archived" : "Inbox"}
          <span
            title={inbox.status === "live" ? "Live" : "Reconnecting"}
            className={`h-2 w-2 rounded-full ${
              inbox.status === "live" ? "bg-[#70B8FE]" : "bg-white/30"
            }`}
          />
        </h2>

        <button
          type="button"
          onClick={onTogglePin}
          aria-pressed={pinned}
          aria-label={pinned ? "Unpin inbox" : "Pin inbox"}
          title={pinned ? "Unpin" : "Pin to keep open"}
          className={`${iconBtn} ${pinned ? "text-white bg-white/[0.08]" : ""}`}
        >
          {pinned ? (
            <PinOff size={17} strokeWidth={2.2} />
          ) : (
            <Pin size={17} strokeWidth={2.2} />
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close inbox"
          title="Close"
          className={iconBtn}
        >
          <ChevronsLeft size={18} strokeWidth={2.2} />
        </button>

        <div ref={filter.ref} className="relative">
          <button
            type="button"
            onClick={() => filter.setOpen((v) => !v)}
            aria-haspopup="menu"
            aria-expanded={filter.open}
            aria-label="Inbox options"
            title="Options"
            className={`${iconBtn} ${
              unreadOnly || archived ? "text-white bg-white/[0.08]" : ""
            }`}
          >
            <ListFilter size={17} strokeWidth={2.2} />
          </button>

          {filter.open && (
            <div
              role="menu"
              className="absolute right-0 top-full z-20 mt-1.5 w-60 rounded-xl border border-white/15 bg-[#2A2A2A] p-1.5 shadow-2xl"
            >
              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={unreadOnly}
                onClick={() => setUnreadOnly((v) => !v)}
                className={menuItem}
              >
                <span className="flex-1 text-left">Unread only</span>
                {unreadOnly && <Check size={16} strokeWidth={2.5} />}
              </button>

              <button
                type="button"
                role="menuitemcheckbox"
                aria-checked={archived}
                onClick={() => inbox.setArchived(!archived)}
                className={menuItem}
              >
                <span className="flex-1 text-left">Show archived</span>
                {archived && <Check size={16} strokeWidth={2.5} />}
              </button>

              {!archived && (
                <>
                  <div className="my-1 h-px bg-white/10" />
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      filter.setOpen(false);
                      run(inbox.markAll, { text: "All marked as read" });
                    }}
                    className={menuItem}
                  >
                    <CheckCheck
                      size={17}
                      strokeWidth={2.2}
                      className="text-[#C5C5C5]"
                    />
                    Mark all as read
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Sliding Tabs Container (Background Removed, Active Pill Only) */}
      <div className="px-3 pb-2.5 pt-1">
        <InboxSlidingTabs
          items={tabItemsWithCounts}
          value={tab}
          onChange={setTab}
          label="Inbox categories"
        />
      </div>

      {/* Content List */}
      <div className="min-h-0 flex-1 overflow-y-auto px-2.5 pb-3">
        {inbox.loading ? (
          <div className="space-y-4 px-2 pt-3" aria-busy="true">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-3">
                <span className="h-9 w-9 animate-pulse rounded-full bg-white/10" />
                <span className="h-12 flex-1 animate-pulse rounded-lg bg-white/10" />
              </div>
            ))}
          </div>
        ) : inbox.error ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-[14px] font-semibold text-[#C5C5C5]">
              {inbox.error}
            </p>
            <button type="button" onClick={inbox.reload} className={smallBtn}>
              Try again
            </button>
          </div>
        ) : visible.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-[#9A9A9A]">
            <Check size={30} strokeWidth={2} />
            <p className="text-[14.5px] font-bold text-[#D4D4D4]">
              {archived ? "Nothing archived" : "You’re all caught up"}
            </p>
          </div>
        ) : (
          GROUPS.map((g) => {
            const list = visible.filter((i) => groupOf(i.at) === g);
            if (!list.length) return null;
            return (
              <div key={g} className="mb-2">
                <p className="px-2 pb-1.5 pt-3 text-[12px] font-extrabold uppercase tracking-[0.08em] text-[#9E9E9E]">
                  {g}
                </p>
                <ul className="space-y-1">
                  {list.map((item) => {
                    const canNote = item.source === "notification";
                    return (
                      <li key={item.id} className="group relative">
                        <div className="rounded-xl px-2.5 py-2.5 transition-colors duration-150 hover:bg-white/[0.07]">
                          <div className="flex items-start gap-3">
                            <Link
                              href={`/${slug}${item.path}`}
                              onClick={() =>
                                inbox.markRead(item).catch(() => undefined)
                              }
                              className="flex min-w-0 flex-1 items-start gap-3"
                            >
                              <KindIcon item={item} />
                              <span className="min-w-0 flex-1">
                                <span className="flex items-center gap-2">
                                  <span
                                    className={`flex-1 truncate text-[14.5px] tracking-tight ${
                                      item.unread
                                        ? "font-bold text-white"
                                        : "font-semibold text-[#C5C5C5]"
                                    }`}
                                  >
                                    {item.title}
                                  </span>
                                  <span
                                    className="shrink-0 text-[12px] font-semibold text-[#8A8A8A] transition-opacity duration-150 group-focus-within:opacity-0 group-hover:opacity-0"
                                    suppressHydrationWarning
                                  >
                                    {ago(item.at)}
                                  </span>
                                </span>
                                {item.sub && (
                                  <span className="block truncate text-[12.5px] font-medium text-[#9A9A9A]">
                                    {item.sub}
                                  </span>
                                )}
                                <span className="mt-0.5 line-clamp-2 block text-[13.5px] font-medium leading-[19px] text-[#A8A8A8]">
                                  {item.body}
                                </span>
                              </span>
                            </Link>
                            {item.unread && (
                              <span
                                className="mt-2 h-2 w-2 shrink-0 rounded-full bg-white"
                                aria-label="Unread"
                              />
                            )}
                          </div>

                          {item.kind === "chat" && !archived && (
                            replyId === item.id ? (
                              <form
                                onSubmit={(e) => {
                                  e.preventDefault();
                                  sendReply(item);
                                }}
                                className="ml-12 mt-2.5 flex gap-1.5"
                              >
                                <input
                                  autoFocus
                                  value={replyText}
                                  onChange={(e) =>
                                    setReplyText(e.target.value)
                                  }
                                  onKeyDown={(e) =>
                                    e.key === "Escape" &&
                                    (setReplyId(null), setReplyText(""))
                                  }
                                  placeholder={`Reply to ${item.title}`}
                                  aria-label={`Reply to ${item.title}`}
                                  maxLength={1000}
                                  className="h-9 min-w-0 flex-1 rounded-lg border border-white/15 bg-white/[0.06] px-3 text-[14px] font-semibold text-white outline-none placeholder:text-[#7E7E7E] focus:border-white/30"
                                />
                                <button
                                  type="submit"
                                  disabled={!replyText.trim() || busy}
                                  aria-label="Send reply"
                                  className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-[#212121] hover:opacity-90 disabled:opacity-40 shadow-sm"
                                >
                                  <Send size={15} strokeWidth={2.4} />
                                </button>
                              </form>
                            ) : (
                              <div className="ml-12 mt-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setReplyId(item.id);
                                    setReplyText("");
                                  }}
                                  className={smallBtn}
                                >
                                  Reply
                                </button>
                              </div>
                            )
                          )}

                          {item.needsAck && (
                            <div className="ml-12 mt-2">
                              <button
                                type="button"
                                onClick={() =>
                                  run(() => inbox.acknowledge(item), {
                                    text: "Acknowledged",
                                  })
                                }
                                className={smallBtn}
                              >
                                Got it
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Hover Quick Actions */}
                        <div className="absolute right-2 top-2 flex items-center gap-0.5 rounded-lg border border-white/15 bg-[#2C2C2C] p-0.5 opacity-0 shadow-lg transition-opacity duration-150 focus-within:opacity-100 group-hover:opacity-100 [@media(hover:none)]:opacity-100">
                          {archived ? (
                            <button
                              type="button"
                              onClick={() =>
                                run(() => inbox.restore(item), {
                                  text: "Restored",
                                })
                              }
                              aria-label="Restore"
                              title="Restore"
                              className={iconBtn}
                            >
                              <ArchiveRestore size={16} strokeWidth={2.2} />
                            </button>
                          ) : (
                            <>
                              {item.unread && !item.needsAck && (
                                <button
                                  type="button"
                                  onClick={() => run(() => inbox.markRead(item))}
                                  aria-label="Mark as read"
                                  title="Mark as read"
                                  className={iconBtn}
                                >
                                  <MailOpen size={16} strokeWidth={2.2} />
                                </button>
                              )}
                              {!item.unread && canNote && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    run(() => inbox.markUnread(item))
                                  }
                                  aria-label="Mark as unread"
                                  title="Mark as unread"
                                  className={iconBtn}
                                >
                                  <Mail size={16} strokeWidth={2.2} />
                                </button>
                              )}
                              {item.kind === "chat" && item.source === "conversation" && !item.needsAck && (
                                <button
                                  type="button"
                                  disabled={dismissBusy !== null || busy}
                                  onClick={() => void dismissChat(item)}
                                  aria-label="Dismiss from Inbox"
                                  title="Dismiss from Inbox"
                                  className={`${iconBtn} disabled:opacity-40`}
                                >
                                  <X size={16} strokeWidth={2.2} />
                                </button>
                              )}

                              {canNote && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    run(() => inbox.archive(item), {
                                      text: "Archived",
                                      undo: () => run(() => inbox.restore(item)),
                                    })
                                  }
                                  aria-label="Archive"
                                  title="Archive"
                                  className={iconBtn}
                                >
                                  <Archive size={16} strokeWidth={2.2} />
                                </button>
                              )}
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

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          className="mx-2.5 mb-2.5 flex shrink-0 items-center gap-3 rounded-xl border border-white/15 bg-[#2C2C2C] px-3.5 py-2.5 text-[14px] font-bold text-white shadow-xl"
        >
          <span className="flex-1">{toast.text}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                toast.undo?.();
                setToast(null);
              }}
              className="text-[#C5C5C5] underline underline-offset-2 hover:text-white"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Footer Link to Messenger */}
      <div className="shrink-0 border-t border-white/[0.10] p-2">
        <Link
          href={`/${slug}/messenger`}
          className="flex h-9 items-center gap-2 rounded-lg px-2.5 text-[14px] font-bold text-[#E5E5E5] transition-colors duration-150 hover:bg-white/[0.08] hover:text-white"
        >
          <span className="flex-1">Open Messenger</span>
          <ArrowUpRight size={17} strokeWidth={2.2} className="text-[#C5C5C5]" />
        </Link>
      </div>

      <ResizeHandle
        handle={resize.handleProps}
        dragging={resize.dragging}
        label="Resize inbox"
        showRest={!inset}
      />
    </section>
  );
}