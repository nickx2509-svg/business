"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, Check, Copy, CornerUpLeft, FileText, Info, Paperclip, Pencil, RotateCw, Send, Trash2, X } from "lucide-react";
import { Avatar } from "../team/teamUi";
import { ConvAvatar, clock, dayLabel } from "./messengerUi";
import { fmtSize } from "../tasks/taskUi";
import { toFailure } from "../../lib/api/api-client";
import { chatApi, type Attached, type Detail, type Msg, type ThreadState } from "../../hook/messenger/useMessenger";

const EMOJI = ["👍", "✅", "👀", "❤️", "🎉"];
const tool = "flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg";

type Props = {
  detail: Detail; thread: ThreadState | undefined; meId: string; nameOf: (id: string) => string;
  draft: string; onDraft: (t: string) => void; infoOpen: boolean; online: boolean;
  onBack: () => void; onInfo: () => void; onLoadOlder: () => void; onRetry: () => void; notify: (m: string) => void;
  send: (text: string, files: Attached[], replyTo: Msg | null, requireAck: boolean) => Promise<string | null>;
  retry: (m: Msg) => Promise<string | null>; discard: (m: Msg) => void;
  edit: (m: Msg, t: string) => Promise<unknown>; remove: (m: Msg) => Promise<unknown>;
  react: (m: Msg, e: string) => Promise<unknown>; acknowledge: (m: Msg) => Promise<unknown>;
};

export default function Thread(p: Props) {
  const { detail: d, thread, meId } = p;
  const msgs = thread?.msgs ?? [];
  const [editing, setEditing] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState<Msg | null>(null);
  const [files, setFiles] = useState<Attached[]>([]);
  const [uploading, setUploading] = useState(false);
  const [needAck, setNeedAck] = useState(true);
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const prevHeight = useRef(0);
  const box = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  const guard = async (fn: () => Promise<unknown>) => { try { await fn(); } catch (e) { p.notify(toFailure(e).message); } };

  /* stay at the bottom for new messages, unless you scrolled up to read */
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el) return;
    if (prevHeight.current) { el.scrollTop = el.scrollHeight - prevHeight.current; prevHeight.current = 0; return; }
    if (stick.current) el.scrollTop = el.scrollHeight;
  }, [msgs.length, thread?.loaded]);
  useEffect(() => { stick.current = true; }, [d.id]);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 180)}px`;
  }, [p.draft]);

  const submit = async () => {
    const text = p.draft.trim();
    if ((!text && files.length === 0) || uploading) return;
    const f = files, r = replyTo;
    p.onDraft(""); setFiles([]); setReplyTo(null); stick.current = true;
    const err = await p.send(text, f, r, d.kind === "BROADCAST" && needAck);
    if (err) p.notify(err);
  };

  const attach = async (list: FileList) => {
    setUploading(true);
    for (const f of Array.from(list)) {
      if (files.length >= 5) { p.notify("You can attach up to 5 files."); break; }
      if (f.size > 10 * 1024 * 1024) { p.notify(`“${f.name}” is larger than 10 MB.`); continue; }
      try { const a = await chatApi.upload(d.id, f); setFiles((l) => [...l, a]); }
      catch (e) { p.notify(toFailure(e).message); }
    }
    setUploading(false);
  };

  const rows: React.ReactNode[] = [];
  let prev: Msg | undefined;
  let dividerDone = false;

  const render = (m: Msg, grouped: boolean) => {
    const mine = m.senderId === meId;
    const isEdit = editing === m.id;
    return (
      <div key={m.id} className={`group/msg relative flex gap-4 px-6 transition-colors duration-100 hover:bg-hover/60 ${grouped ? "py-0.5" : "pb-1 pt-3"} ${m.pending ? "opacity-60" : ""}`}>
        <div className="w-10 shrink-0">
          {grouped ? <span className="hidden pt-1 text-right text-[11.5px] text-fg-disabled group-hover/msg:block" suppressHydrationWarning>{clock(m.at)}</span> : <Avatar name={m.senderName} size={40} />}
        </div>
        <div className="min-w-0 flex-1">
          {!grouped && <p className="flex items-baseline gap-2.5"><span className="text-[16px] font-semibold text-fg">{mine ? "You" : m.senderName}</span><span className="text-[13px] text-fg-muted" suppressHydrationWarning>{clock(m.at)}</span></p>}

          {m.replyTo && !m.deleted && (
            <p className="mb-1 flex min-w-0 items-center gap-2 border-l-2 border-line-strong pl-3 text-[14px] text-fg-muted"><CornerUpLeft size={13} className="shrink-0" /><span className="shrink-0 font-medium text-fg-secondary">{m.replyTo.senderName.split(" ")[0]}</span><span className="truncate">{m.replyTo.text || "Attachment"}</span></p>
          )}

          {m.deleted ? <p className="text-[15px] italic text-fg-muted">This message was deleted.</p> : isEdit ? (
            <div>
              <textarea autoFocus value={editText} onChange={(e) => setEditText(e.target.value)} rows={2} maxLength={4000} aria-label="Edit message"
                onKeyDown={(e) => {
                  if (e.key === "Escape") setEditing(null);
                  if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); guard(async () => { await p.edit(m, editText); setEditing(null); }); }
                }}
                className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-[16px] text-fg outline-none focus:border-fg-muted" />
              <p className="mt-2 flex items-center gap-2 text-[13.5px] text-fg-muted">
                <button type="button" onClick={() => setEditing(null)} className="h-9 rounded-lg px-3 text-fg-secondary hover:bg-hover">Cancel</button>
                <button type="button" onClick={() => guard(async () => { await p.edit(m, editText); setEditing(null); })} className="h-9 rounded-lg bg-fg px-4 font-medium text-app">Save</button>
                <span>Enter to save, Esc to cancel</span>
              </p>
            </div>
          ) : (
            <>
              {m.text && <p className="whitespace-pre-wrap break-words text-[16.5px] leading-[27px] text-fg">{m.text}{m.edited && <span className="ml-2 text-[13px] text-fg-muted">(edited)</span>}</p>}
              {m.files.length > 0 && (
                <ul className="mt-2 flex flex-wrap gap-3">
                  {m.files.map((f) => f.mime.startsWith("image/") ? (
                    <li key={f.id}><a href={chatApi.fileUrl(m.convId, f.id)} target="_blank" rel="noopener noreferrer">{/* eslint-disable-next-line @next/next/no-img-element */}<img src={chatApi.fileUrl(m.convId, f.id)} alt={f.name} className="max-h-60 max-w-[320px] rounded-xl border border-line object-cover" /></a></li>
                  ) : (
                    <li key={f.id}><a href={chatApi.fileUrl(m.convId, f.id)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-line px-4 py-2.5 hover:bg-hover"><FileText size={20} strokeWidth={1.5} className="text-olive" /><span className="max-w-[220px] truncate text-[15px] text-fg">{f.name}</span><span className="text-[13px] text-fg-muted">{fmtSize(f.size)}</span></a></li>
                  ))}
                </ul>
              )}
              {m.reactions.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-2">
                  {m.reactions.map((r) => {
                    const on = r.userIds.includes(meId);
                    return <button key={r.emoji} type="button" aria-pressed={on} title={r.userIds.map(p.nameOf).join(", ")} onClick={() => guard(() => p.react(m, r.emoji))}
                      className={`flex h-8 items-center gap-1.5 rounded-full border px-3 text-[14px] ${on ? "border-olive bg-olive-soft text-fg" : "border-line text-fg-secondary hover:bg-hover"}`}><span>{r.emoji}</span><span className="tabular">{r.userIds.length}</span></button>;
                  })}
                </div>
              )}
              {m.ack && (mine ? (
                <p className="mt-2 flex items-center gap-2 text-[14.5px] text-fg-muted"><Check size={15} strokeWidth={2} className="text-olive" />{m.ack.by.length} of {m.ack.total} acknowledged</p>
              ) : m.ack.by.includes(meId) ? (
                <p className="mt-2 flex items-center gap-2 text-[14.5px] text-fg-muted"><Check size={15} strokeWidth={2} className="text-olive" />You acknowledged this</p>
              ) : (
                <button type="button" onClick={() => guard(() => p.acknowledge(m))} className="mt-2.5 h-10 rounded-lg bg-olive px-5 text-[15px] font-medium text-app hover:opacity-90">Got it</button>
              ))}
              {m.failed && <p className="mt-1.5 flex items-center gap-3 text-[14px] text-clay">Not sent. <button type="button" onClick={() => p.retry(m)} className="flex items-center gap-1 underline"><RotateCw size={13} /> Try again</button><button type="button" onClick={() => p.discard(m)} className="underline">Discard</button></p>}
            </>
          )}

          {confirm === m.id && (
            <div className="mt-2 flex flex-wrap items-center gap-3 rounded-xl border border-line bg-surface px-4 py-3">
              <p className="min-w-0 flex-1 text-[15px] text-fg-secondary">Delete this message for everyone?</p>
              <button type="button" onClick={() => setConfirm(null)} className="h-9 rounded-lg px-3 text-[14px] text-fg-secondary hover:bg-hover">Keep</button>
              <button type="button" onClick={() => guard(async () => { await p.remove(m); setConfirm(null); })} className="h-9 rounded-lg bg-danger px-4 text-[14px] font-medium text-app">Delete</button>
            </div>
          )}
        </div>

        {!m.deleted && !m.pending && !m.failed && !isEdit && (
          <div className="absolute -top-4 right-6 hidden items-center rounded-xl border border-line bg-raised p-1 group-focus-within/msg:flex group-hover/msg:flex">
            {EMOJI.map((e) => <button key={e} type="button" onClick={() => guard(() => p.react(m, e))} aria-label={`React ${e}`} className={`${tool} text-[16px]`}>{e}</button>)}
            <span className="mx-1 h-5 w-px bg-line" />
            {d.canPost && <button type="button" onClick={() => { setReplyTo(m); box.current?.focus(); }} aria-label="Reply" title="Reply" className={tool}><CornerUpLeft size={16} strokeWidth={1.7} /></button>}
            {m.text && <button type="button" onClick={() => navigator.clipboard.writeText(m.text).then(() => p.notify("Copied"), () => undefined)} aria-label="Copy" title="Copy" className={tool}><Copy size={16} strokeWidth={1.7} /></button>}
            {mine && m.text && <button type="button" onClick={() => { setEditing(m.id); setEditText(m.text); }} aria-label="Edit" title="Edit" className={tool}><Pencil size={16} strokeWidth={1.7} /></button>}
            {(mine || (detailAdminCanDelete(d))) && <button type="button" onClick={() => setConfirm(m.id)} aria-label="Delete" title="Delete" className={`${tool} hover:!text-danger`}><Trash2 size={16} strokeWidth={1.7} /></button>}
          </div>
        )}
      </div>
    );
  };

  msgs.forEach((m) => {
    const newDay = !prev || dayLabel(prev.at) !== dayLabel(m.at);
    if (newDay) rows.push(<div key={`d-${m.id}`} className="flex items-center gap-4 px-6 pb-1 pt-6"><span className="h-px flex-1 bg-line" /><span className="text-[13.5px] font-medium text-fg-muted" suppressHydrationWarning>{dayLabel(m.at)}</span><span className="h-px flex-1 bg-line" /></div>);
    const firstUnread = !dividerDone && !m.pending && thread && m.seq > thread.lastRead && m.senderId !== meId;
    if (firstUnread) { dividerDone = true; rows.push(<div key="new" className="flex items-center gap-4 px-6 py-2"><span className="h-px flex-1 bg-clay/50" /><span className="text-[13.5px] font-medium text-clay">New messages</span><span className="h-px flex-1 bg-clay/50" /></div>); }
    const grouped = !newDay && !firstUnread && !!prev && prev.senderId === m.senderId && new Date(m.at).getTime() - new Date(prev.at).getTime() < 5 * 60000 && !prev.deleted && !m.deleted && !m.ack && !m.replyTo;
    rows.push(render(m, grouped));
    prev = m;
  });

  const placeholder = d.kind === "BROADCAST" ? `Broadcast to ${d.title}` : `Message ${d.title}`;
  const header = { kind: d.kind, title: d.title, online: p.online };

  return (
    <div className="flex h-full min-w-0 flex-1 flex-col">
      <header className="flex h-16 shrink-0 items-center gap-4 border-b border-line px-6">
        <button type="button" onClick={p.onBack} aria-label="Back" className={`${tool} md:hidden`}><ArrowLeft size={19} strokeWidth={1.7} /></button>
        <ConvAvatar c={header} size={40} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[18px] font-semibold text-fg">{d.title}</h2>
          <p className="truncate text-[14px] text-fg-muted">{d.kind === "DM" ? (p.online ? "Online now" : d.members.find((m) => m.id !== meId)?.jobTitle || "Away") : d.kind === "BROADCAST" ? `Broadcast · ${d.members.length} recipients` : `${d.members.length} members${d.topic ? ` · ${d.topic}` : ""}`}</p>
        </div>
        <button type="button" onClick={p.onInfo} aria-pressed={p.infoOpen} aria-label="Details" title="Details" className={`${tool} ${p.infoOpen ? "bg-active text-fg" : ""}`}><Info size={20} strokeWidth={1.6} /></button>
      </header>

      <div ref={scroller} onScroll={(e) => { const el = e.currentTarget; stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 120; }} className="min-h-0 flex-1 overflow-y-auto pb-4">
        {thread?.hasMore && <div className="flex justify-center pt-4"><button type="button" disabled={thread.loading} onClick={() => { prevHeight.current = scroller.current?.scrollHeight ?? 0; p.onLoadOlder(); }} className="h-10 rounded-lg border border-line px-5 text-[14.5px] text-fg-secondary hover:bg-hover disabled:opacity-50">{thread.loading ? "Loading…" : "Load earlier messages"}</button></div>}
        
        {thread?.error && !thread.loaded ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
            <p className="text-[18px] text-fg">Could not load messages</p>
            <p className="max-w-md text-[15.5px] text-fg-muted">{thread.error}</p>
            <button type="button" onClick={p.onRetry} className="h-11 rounded-lg bg-fg px-5 text-[15px] font-medium text-app hover:opacity-90">Try again</button>
          </div>
        ) : !thread?.loaded ? (
          <div className="space-y-5 p-6" aria-busy="true">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="flex gap-4"><span className="h-10 w-10 animate-pulse rounded-full bg-active" /><span className="h-12 flex-1 animate-pulse rounded bg-active" /></div>)}</div>
        ) : msgs.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center"><ConvAvatar c={header} size={64} /><p className="text-[19px] font-semibold text-fg">{d.title}</p><p className="text-[15.5px] text-fg-muted">{d.kind === "DM" ? "This is the start of your conversation. Say hello." : "No messages yet."}</p></div>
        ) : rows}
      </div>

      <div className="shrink-0 px-6 pb-5">
        {!d.canPost ? (
          <p className="rounded-xl bg-inset px-5 py-4 text-center text-[15px] text-fg-muted">{d.kind === "BROADCAST" ? "Only the people who send broadcasts can post here. You can react and acknowledge." : "You cannot post here."}</p>
        ) : (
          <div className="rounded-2xl border border-line-strong bg-surface transition-colors duration-100 focus-within:border-fg-muted">
            {replyTo && <div className="flex items-center gap-2 border-b border-line px-4 py-2 text-[14px] text-fg-muted"><CornerUpLeft size={14} /><span className="min-w-0 flex-1 truncate">Replying to <span className="font-medium text-fg-secondary">{replyTo.senderName.split(" ")[0]}</span>: {replyTo.text || "Attachment"}</span><button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply" className="hover:text-fg"><X size={15} /></button></div>}
            {files.length > 0 && <ul className="flex flex-wrap gap-2 border-b border-line px-4 py-2.5">{files.map((f) => <li key={f.id} className="flex items-center gap-2 rounded-lg bg-active px-3 py-1.5"><FileText size={15} strokeWidth={1.6} className="text-fg-muted" /><span className="max-w-[180px] truncate text-[14px] text-fg">{f.name}</span><button type="button" onClick={() => setFiles((l) => l.filter((x) => x.id !== f.id))} aria-label={`Remove ${f.name}`} className="text-fg-muted hover:text-fg"><X size={14} /></button></li>)}</ul>}
            <textarea ref={box} value={p.draft} onChange={(e) => p.onDraft(e.target.value)} rows={1} maxLength={4000} placeholder={placeholder} aria-label="Write a message"
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
              className="block max-h-44 w-full resize-none bg-transparent px-4 pt-3.5 text-[16.5px] leading-[26px] text-fg outline-none placeholder:text-fg-disabled" />
            <div className="flex items-center gap-2 px-3 pb-3 pt-1">
              <button type="button" onClick={() => picker.current?.click()} aria-label="Attach files" title="Attach files" className={tool}><Paperclip size={19} strokeWidth={1.6} /></button>
              <input ref={picker} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) attach(e.target.files); e.target.value = ""; }} />
              {d.kind === "BROADCAST" && <label className="flex cursor-pointer items-center gap-2 text-[14.5px] text-fg-secondary"><input type="checkbox" checked={needAck} onChange={(e) => setNeedAck(e.target.checked)} className="h-4 w-4 accent-[var(--olive)]" /> Ask for acknowledgment</label>}
              <span className="flex-1 px-1 text-[13px] text-fg-muted">{uploading ? "Uploading…" : "Enter to send, Shift+Enter for a new line"}</span>
              <button type="button" onClick={submit} disabled={(!p.draft.trim() && files.length === 0) || uploading} className="flex h-10 items-center gap-2 rounded-lg bg-fg px-4 text-[15px] font-medium text-app hover:opacity-90 disabled:opacity-40"><Send size={16} strokeWidth={1.9} /> Send</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* Admins may delete messages in groups and broadcasts they belong to. The server enforces it too. */
function detailAdminCanDelete(d: Detail) {
  return d.canManage || d.kind === "BROADCAST" ? false : false;
}