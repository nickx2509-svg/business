"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft, Check, MoreHorizontal, Paperclip, Plus, Reply, Search, Smile, X } from "lucide-react";
import { Avatar, Modal } from "../team/teamUi";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";
import { useChat, type Conv, type Msg, type Person } from "../../hook/messenger/useChat";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";
const BLUE = "#70B8FE";
const EMOJI = ["👍", "✅", "❤️", "😂"];
const when = (iso: string | null) => { if (!iso) return ""; const d = new Date(iso); const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 864e5); return days <= 0 ? d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : days === 1 ? "Yesterday" : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(d); };
const dayLabel = (iso: string) => { const days = Math.round((new Date().setHours(0, 0, 0, 0) - new Date(iso).setHours(0, 0, 0, 0)) / 864e5); return days <= 0 ? "Today" : days === 1 ? "Yesterday" : new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date(iso)); };
const size = (n: number) => (n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1)} MB`);
const field = "h-11 w-full rounded-lg bg-[#2A2A2A] px-3.5 text-[15px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0] placeholder:text-[#7F7A69]";

const Active = ({ on }: { on: boolean }) => <i className="h-2 w-2 shrink-0 rounded-full" style={{ background: on ? BLUE : "#4A4A48" }} />;

function Row({ c, active, onClick }: { c: Conv; active: boolean; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#2A2A2A] ${active ? "bg-[#2A2A2A]" : ""}`}>
      <span className="relative shrink-0"><Avatar name={c.name} size={38} />{c.kind === "DM" && <span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-[var(--app,#1c1c1c)] p-[2px]"><Active on={c.online} /></span>}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2"><span className={`flex-1 truncate text-[15px] ${c.unread ? "font-semibold text-fg" : "text-fg"}`}>{c.name}</span><span className={`shrink-0 text-[12px] ${MUTED}`} suppressHydrationWarning>{when(c.lastAt)}</span></span>
        <span className="flex items-center gap-2"><span className={`flex-1 truncate text-[13.5px] ${c.unread ? "text-fg" : MUTED}`}>{c.lastText || (c.kind === "DM" ? (c.online ? "Active now" : "No messages yet") : `${c.members} people`)}</span>
          {c.unread > 0 && <span className="tabular rounded-full px-1.5 text-[11.5px] font-semibold text-[#1F1F1F]" style={{ background: BLUE }}>{c.unread > 99 ? "99+" : c.unread}</span>}</span>
      </span>
    </button>
  );
}

function PersonRow({ p, onClick }: { p: Person; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:bg-[#2A2A2A]">
      <span className="relative shrink-0"><Avatar name={p.name} size={38} /><span className="absolute -bottom-0.5 -right-0.5 rounded-full bg-[var(--app,#1c1c1c)] p-[2px]"><Active on={p.online} /></span></span>
      <span className="min-w-0 flex-1"><span className="block truncate text-[15px] text-fg">{p.name}</span><span className={`block truncate text-[13.5px] ${p.online ? "" : MUTED}`} style={p.online ? { color: BLUE } : undefined}>{p.online ? "Active now" : p.jobTitle || "Offline"}</span></span>
    </button>
  );
}

export default function MessengerApp({ slug }: { slug: string }) {
  const router = useRouter();
  const q = useSearchParams();
  const key = (useParams<{ key?: string[] }>().key ?? [])[0] ?? null;
  const [text, setText] = useState("");
  const [find, setFind] = useState("");
  const [modal, setModal] = useState<null | "group" | "broadcast">(null);
  const [toast, setToast] = useState<string | null>(null);
  const [reply, setReply] = useState<Msg | null>(null);
  const [editing, setEditing] = useState<{ m: Msg; text: string } | null>(null);
  const [files, setFiles] = useState<{ id: string; name: string; size: number }[]>([]);
  const [uploading, setUploading] = useState(false);
  const [ackReq, setAckReq] = useState(false);
  const [mobileThread, setMobileThread] = useState(!!key);
  const plus = useDropdown();
  const end = useRef<HTMLDivElement>(null);
  const pick = useRef<HTMLInputElement>(null);

  const [activeId, setActiveId] = useState<string | null>(null);
  const chat = useChat(activeId);
  const d = chat.data;
  const convs = d?.conversations ?? [];
  const cur = convs.find((c) => c.key === key) ?? null;
  useEffect(() => { setActiveId(cur?.id ?? null); setReply(null); setEditing(null); setFiles([]); setAckReq(false); setText(""); setMobileThread(!!cur); }, [cur?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  /* old links (?c=<database id>) are swapped for the hidden key */
  useEffect(() => { const c = q.get("c"); if (c && d) { const hit = d.conversations.find((x) => x.id === c); router.replace(hit ? `/${slug}/messenger/${hit.key}` : `/${slug}/messenger`); } }, [q, d, router, slug]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const th = activeId ? chat.threads[activeId] : undefined;
  const msgs = th?.msgs ?? [];
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs.length, activeId]);

  const guard = async (fn: () => Promise<unknown>) => { try { await fn(); return true; } catch (e) { setToast(toFailure(e).message); return false; } };
  const open = (c: Conv | null) => { if (c) router.push(`/${slug}/messenger/${c.key}`); };

  const n = find.trim().toLowerCase();
  const match = (c: Conv) => !n || c.name.toLowerCase().includes(n);
  const bc = convs.filter((c) => c.kind === "BROADCAST" && match(c));
  const groups = convs.filter((c) => c.kind === "GROUP" && match(c));
  const dms = convs.filter((c) => c.kind === "DM" && match(c));
  const hasDm = new Set(convs.filter((c) => c.kind === "DM").map((c) => c.peerId));
  const people = (d?.people ?? []).filter((p) => !hasDm.has(p.id) && (!n || p.name.toLowerCase().includes(n)));
  const unreadTotal = convs.reduce((s, c) => s + c.unread, 0);

  const submit = async () => {
    if (!cur || (!text.trim() && !files.length)) return;
    const body = text, f = files, r = reply, ack = ackReq;
    setText(""); setFiles([]); setReply(null);
    if (!(await guard(() => chat.send(cur.id, body, { replyToId: r?.id ?? null, fileIds: f.map((x) => x.id), requireAck: cur.kind === "BROADCAST" && ack })))) setText(body);
  };
  const attach = async (list: FileList) => {
    if (!cur) return; setUploading(true);
    for (const f of Array.from(list)) { if (f.size > 10 * 1048576) { setToast(`“${f.name}” is larger than 10 MB.`); continue; } try { const r = await chat.upload(cur.id, f); setFiles((x) => [...x, r]); } catch (e) { setToast(toFailure(e).message); } }
    setUploading(false);
  };

  const bubbles = useMemo(() => msgs.map((m, i) => {
    const p = msgs[i - 1];
    return { m, day: !p || dayLabel(p.at) !== dayLabel(m.at), head: !p || p.senderId !== m.senderId || +new Date(m.at) - +new Date(p.at) > 300000 || dayLabel(p.at) !== dayLabel(m.at) };
  }), [msgs]);

  const Section = ({ title, children }: { title: string; children: React.ReactNode }) => <section className="mb-4"><h2 className={`px-3 pb-1.5 pt-2 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>{title}</h2>{children}</section>;

  return (
    <div className="flex h-[calc(100dvh-52px)] min-h-0">
      {/* ---------------- left: conversations ---------------- */}
      <aside className={`${mobileThread ? "hidden md:flex" : "flex"} w-full shrink-0 flex-col border-r border-line md:w-[340px]`}>
        <div className="flex items-center gap-2 px-5 pb-3 pt-5">
          <h1 className="flex-1 text-[22px] font-semibold tracking-tight text-fg">Messages{unreadTotal > 0 && <span className="ml-2.5 text-[14px] font-medium" style={{ color: BLUE }}>{unreadTotal} new</span>}</h1>
          <div ref={plus.ref} className="relative">
            <button type="button" onClick={() => plus.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={plus.open} aria-label="New" className="btn-solid"><Plus size={17} /> New</button>
            {plus.open && <div role="menu" className={`absolute right-0 top-full z-30 mt-2 w-56 ${MENU_PANEL}`}>
              <button type="button" role="menuitem" onClick={() => { plus.setOpen(false); setModal("group"); }} className={MENU_ITEM}>New group</button>
              {(d?.audiences.length ?? 0) > 0 && <button type="button" role="menuitem" onClick={() => { plus.setOpen(false); setModal("broadcast"); }} className={MENU_ITEM}>New broadcast</button>}
            </div>}
          </div>
        </div>
        <div className="relative px-5 pb-3"><Search size={16} className={`pointer-events-none absolute left-8 top-1/2 -translate-y-[60%] ${MUTED}`} /><input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search people and chats" aria-label="Search conversations" className={`${field} pl-10`} /></div>

        <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-6">
          {chat.loading ? <div className="space-y-3 px-3 pt-3" aria-busy="true">{[0, 1, 2, 3, 4].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-active/60" />)}</div>
            : chat.error ? <div className="px-5 py-10 text-center"><p className="text-[14.5px] text-[#DE6E78]">{chat.error}</p><button type="button" onClick={chat.reload} className="btn-quiet mt-3">Try again</button></div> : (
            <>
              {bc.length > 0 && <Section title="Broadcasts">{bc.map((c) => <Row key={c.id} c={c} active={c.id === cur?.id} onClick={() => open(c)} />)}</Section>}
              {groups.length > 0 && <Section title="Groups">{groups.map((c) => <Row key={c.id} c={c} active={c.id === cur?.id} onClick={() => open(c)} />)}</Section>}
              {dms.length > 0 && <Section title="Direct messages">{dms.map((c) => <Row key={c.id} c={c} active={c.id === cur?.id} onClick={() => open(c)} />)}</Section>}
              {people.length > 0 && <Section title="People">{people.map((p) => <PersonRow key={p.id} p={p} onClick={async () => { const c = await chat.startDm(p.id).catch((e) => { setToast(toFailure(e).message); return null; }); open(c); }} />)}</Section>}
              {!bc.length && !groups.length && !dms.length && !people.length && <p className={`px-5 py-16 text-center text-[14.5px] ${MUTED}`}>{n ? "Nothing matches." : "No one else is in this workspace yet."}</p>}
            </>)}
        </div>
      </aside>

      {/* ---------------- right: the open conversation ---------------- */}
      <section className={`${mobileThread ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
        {!cur ? (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center"><p className="text-[20px] font-semibold text-fg">Select a conversation</p><p className={`mt-2 max-w-sm text-[15px] ${MUTED}`}>Pick a person, group or broadcast on the left to start.</p></div>
        ) : (
          <>
            <header className="flex h-[68px] shrink-0 items-center gap-3 border-b border-line px-4 md:px-6">
              <button type="button" onClick={() => { setMobileThread(false); router.push(`/${slug}/messenger`); }} aria-label="Back" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg md:hidden`}><ArrowLeft size={19} /></button>
              <Avatar name={cur.name} size={38} />
              <div className="min-w-0 flex-1"><p className="truncate text-[16.5px] font-semibold text-fg">{cur.name}</p>
                <p className={`flex items-center gap-2 text-[13px] ${MUTED}`}>{cur.kind === "DM" ? <><Active on={cur.online} /><span style={cur.online ? { color: BLUE } : undefined}>{cur.online ? "Active now" : "Offline"}</span></> : `${cur.kind === "BROADCAST" ? "Broadcast" : "Group"} · ${cur.members} people`}</p></div>
              {cur.kind !== "DM" && <button type="button" onClick={async () => { if (await guard(() => chat.leave(cur.id))) router.push(`/${slug}/messenger`); }} className="btn-quiet">Leave</button>}
            </header>

            <div className="min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8">
              <div className="mx-auto max-w-[760px]">
                {th?.error && !th.loaded ? <div className="py-20 text-center"><p className="text-[16px] text-fg">Could not load messages</p><p className={`mt-1 text-[14px] ${MUTED}`}>{th.error}</p><button type="button" onClick={() => chat.loadThread(cur.id)} className="btn-solid mt-5">Try again</button></div>
                  : !th?.loaded ? <div className="space-y-5" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="h-14 w-2/3 animate-pulse rounded-xl bg-active/60" />)}</div>
                  : msgs.length === 0 ? <p className={`py-24 text-center text-[15px] ${MUTED}`}>No messages yet. Say hello.</p> : (
                  <>
                    {th.hasMore && <div className="mb-4 text-center"><button type="button" onClick={() => chat.older(cur.id)} className="btn-quiet">Load earlier messages</button></div>}
                    {bubbles.map(({ m, day, head }) => {
                      const mine = m.senderId === d?.meId;
                      return (
                        <div key={m.id}>
                          {day && <p className={`my-5 text-center text-[12.5px] ${MUTED}`} suppressHydrationWarning>{dayLabel(m.at)}</p>}
                          <div className={`group flex gap-3 ${head ? "mt-5" : "mt-1"} ${mine ? "flex-row-reverse" : ""}`}>
                            <span className="w-8 shrink-0">{head && !mine && <Avatar name={m.senderName} size={32} />}</span>
                            <div className={`min-w-0 max-w-[78%] ${mine ? "items-end" : ""}`}>
                              {head && !mine && cur.kind !== "DM" && <p className={`mb-1 text-[12.5px] ${MUTED}`}>{m.senderName}</p>}
                              {editing?.m.id === m.id ? (
                                <form onSubmit={async (e) => { e.preventDefault(); if (await guard(() => chat.edit(m, editing.text))) setEditing(null); }} className="flex gap-2"><input autoFocus value={editing.text} onChange={(e) => setEditing({ m, text: e.target.value })} className={field} aria-label="Edit message" /><button type="submit" className="btn-solid">Save</button><button type="button" onClick={() => setEditing(null)} className="btn-quiet">Cancel</button></form>
                              ) : m.deleted ? <p className={`rounded-2xl border border-line px-4 py-2.5 text-[14px] italic ${MUTED}`}>This message was deleted</p> : (
                                <div className={`rounded-2xl px-4 py-2.5 ${mine ? "bg-[var(--tab-bg)]" : "bg-[#262626]"} ${m.failed ? "ring-1 ring-[#DE6E78]" : ""} ${m.pending ? "opacity-60" : ""}`}>
                                  {m.replyTo && <p className={`mb-2 border-l-2 pl-3 text-[13px] ${MUTED}`} style={{ borderColor: BLUE }}><span className="text-fg">{m.replyTo.senderName}</span> {m.replyTo.text}</p>}
                                  {m.text && <p className="whitespace-pre-wrap break-words text-[15.5px] leading-6 text-fg">{m.text}{m.edited && <span className={`ml-2 text-[12px] ${MUTED}`}>edited</span>}</p>}
                                  {m.files.map((f) => <a key={f.id} href={`/api/messenger/conversations/${m.convId}/files/${f.id}`} target="_blank" rel="noopener noreferrer" className="mt-2 flex items-center gap-2 rounded-lg bg-black/20 px-3 py-2 text-[13.5px] text-fg hover:underline"><Paperclip size={14} /><span className="truncate">{f.name}</span><span className={MUTED}>{size(f.size)}</span></a>)}
                                  {m.ack && <p className={`mt-2.5 flex flex-wrap items-center gap-3 text-[12.5px] ${MUTED}`}>{m.ack.by.length} of {m.ack.total} acknowledged{!mine && !m.ack.by.includes(d?.meId ?? "") && <button type="button" onClick={() => guard(() => chat.ack(m))} className="btn-solid !h-8 !px-3 !text-[13px]">Acknowledge</button>}</p>}
                                </div>
                              )}
                              {m.reactions.length > 0 && <div className="mt-1.5 flex flex-wrap gap-1.5">{m.reactions.map((r) => { const on = r.userIds.includes(d?.meId ?? ""); return <button key={r.emoji} type="button" onClick={() => guard(() => chat.react(m, r.emoji))} className="rounded-full px-2.5 py-0.5 text-[13px] transition-colors" style={on ? { background: "rgba(112,184,254,.2)" } : { background: "#2A2A2A" }}>{r.emoji} {r.userIds.length}</button>; })}</div>}
                              {m.failed && <p className="mt-1 text-[12.5px] text-[#DE6E78]">Not sent. <button type="button" onClick={() => { chat.discard(cur.id, m.clientId); setText(m.text); }} className="underline">Edit and retry</button></p>}
                            </div>
                            {!m.deleted && !m.pending && !m.failed && !editing && (
                              <div className="flex items-start gap-0.5 self-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                                <button type="button" onClick={() => setReply(m)} aria-label="Reply" className={`flex h-8 w-8 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><Reply size={16} /></button>
                                <span className="group/e relative"><button type="button" aria-label="React" className={`flex h-8 w-8 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><Smile size={16} /></button>
                                  <span className="absolute bottom-full right-0 z-10 hidden gap-1 rounded-xl bg-[#303030] p-1.5 shadow-pop group-hover/e:flex group-focus-within/e:flex">{EMOJI.map((e) => <button key={e} type="button" onClick={() => guard(() => chat.react(m, e))} className="h-8 w-8 rounded-lg text-[17px] hover:bg-[#4F4F4F]">{e}</button>)}</span></span>
                                {(mine || false) && <MsgMenu onEdit={() => setEditing({ m, text: m.text })} onDelete={() => guard(() => chat.remove(m))} />}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </>)}
                <div ref={end} />
              </div>
            </div>

            <footer className="shrink-0 px-4 pb-5 md:px-8">
              <div className="mx-auto max-w-[760px]">
                {reply && <p className={`mb-2 flex items-center gap-3 rounded-lg bg-[#262626] px-4 py-2 text-[13.5px] ${MUTED}`}><Reply size={14} /><span className="min-w-0 flex-1 truncate">Replying to <span className="text-fg">{reply.senderName}</span>: {reply.text}</span><button type="button" onClick={() => setReply(null)} aria-label="Cancel reply"><X size={15} /></button></p>}
                {files.length > 0 && <div className="mb-2 flex flex-wrap gap-2">{files.map((f) => <span key={f.id} className="flex items-center gap-2 rounded-lg bg-[#262626] px-3 py-1.5 text-[13px] text-fg"><Paperclip size={13} />{f.name}<button type="button" onClick={() => setFiles((x) => x.filter((y) => y.id !== f.id))} aria-label={`Remove ${f.name}`}><X size={13} /></button></span>)}</div>}
                <div className="rounded-[20px] bg-[#2A2A2A] p-2.5 transition-shadow focus-within:ring-2 focus-within:ring-[#257DE0]">
                  <textarea value={text} onChange={(e) => setText(e.target.value)} rows={1} maxLength={4000} aria-label={`Message ${cur.name}`} placeholder={cur.kind === "BROADCAST" ? "Write an announcement" : `Message ${cur.name}`}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); submit(); } }}
                    className="block max-h-40 min-h-[44px] w-full resize-none bg-transparent px-3 py-2.5 text-[15.5px] leading-6 text-fg outline-none placeholder:text-[#7F7A69]" />
                  <div className="flex items-center gap-1 pt-1">
                    <button type="button" onClick={() => pick.current?.click()} disabled={uploading} aria-label="Attach a file" className={`flex h-10 w-10 items-center justify-center rounded-xl ${MUTED} hover:bg-[#3B3B3B] hover:text-fg`}><Paperclip size={19} /></button>
                    <input ref={pick} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) attach(e.target.files); e.target.value = ""; }} />
                    {cur.kind === "BROADCAST" && <label className={`flex cursor-pointer items-center gap-2 px-2 text-[13.5px] ${MUTED}`}><input type="checkbox" checked={ackReq} onChange={(e) => setAckReq(e.target.checked)} className="h-4 w-4" />Ask everyone to acknowledge</label>}
                    <span className={`ml-auto mr-2 hidden text-[12.5px] sm:block ${MUTED}`}>{uploading ? "Uploading…" : "Enter to send · Shift+Enter for a new line"}</span>
                    <button type="button" onClick={submit} disabled={(!text.trim() && !files.length) || uploading} aria-label="Send" className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#EFEFEF] text-[#1F1F1F] transition-all hover:bg-[#D7D7D7] active:scale-95 disabled:opacity-35"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V6" /><path d="M6.5 11.5 12 6l5.5 5.5" /></svg></button>
                  </div>
                </div>
              </div>
            </footer>
          </>
        )}
      </section>

      {modal === "group" && d && <GroupModal people={d.people} onClose={() => setModal(null)} onCreate={async (name, ids) => { const c = await chat.makeGroup(name, ids); setModal(null); open(c); }} />}
      {modal === "broadcast" && d && <BroadcastModal audiences={d.audiences} onClose={() => setModal(null)} onSend={async (a, t, ack) => { const c = await chat.broadcast(a, t, ack); setModal(null); open(c); }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}

function MsgMenu({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  const m = useDropdown();
  return (
    <div ref={m.ref} className="relative">
      <button type="button" onClick={() => m.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={m.open} aria-label="Message options" className={`flex h-8 w-8 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><MoreHorizontal size={17} /></button>
      {m.open && <div role="menu" className={`absolute bottom-full right-0 z-20 mb-1 w-40 ${MENU_PANEL}`}><button type="button" role="menuitem" onClick={() => { m.setOpen(false); onEdit(); }} className={MENU_ITEM}>Edit</button><button type="button" role="menuitem" onClick={() => { m.setOpen(false); onDelete(); }} className={MENU_DANGER}>Delete</button></div>}
    </div>
  );
}

function GroupModal({ people, onClose, onCreate }: { people: Person[]; onClose: () => void; onCreate: (name: string, ids: string[]) => Promise<void> }) {
  const [name, setName] = useState(""); const [ids, setIds] = useState<string[]>([]); const [f, setF] = useState(""); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const list = people.filter((p) => !f.trim() || p.name.toLowerCase().includes(f.trim().toLowerCase()));
  const go = async () => { if (name.trim().length < 2) return setErr("Give the group a name."); if (!ids.length) return setErr("Choose at least one person."); setBusy(true); try { await onCreate(name, ids); } catch (e) { setErr(toFailure(e).message); setBusy(false); } };
  return (
    <Modal label="New group" onClose={onClose} size="md"><div className="p-7">
      <h2 className="text-[22px] font-semibold text-fg">New group</h2>
      <input autoFocus value={name} onChange={(e) => { setName(e.target.value); setErr(null); }} maxLength={60} placeholder="Group name" aria-label="Group name" className={`${field} mt-5`} />
      <input value={f} onChange={(e) => setF(e.target.value)} placeholder="Search people" aria-label="Search people" className={`${field} mt-3`} />
      <ul className="mt-3 max-h-64 overflow-y-auto">{list.map((p) => { const on = ids.includes(p.id); return <li key={p.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => { setIds((x) => (on ? x.filter((i) => i !== p.id) : [...x, p.id])); setErr(null); }} className="flex w-full items-center gap-3 rounded-lg px-2 py-2.5 text-left hover:bg-[#303030]"><span className={`flex h-5 w-5 items-center justify-center rounded border ${on ? "border-transparent" : "border-line-strong"}`} style={on ? { background: BLUE } : undefined}>{on && <Check size={13} strokeWidth={3} className="text-[#1F1F1F]" />}</span><Avatar name={p.name} size={30} /><span className="flex-1 truncate text-[15px] text-fg">{p.name}</span></button></li>; })}</ul>
      {err && <p role="alert" className="mt-3 text-[14px] text-[#DE6E78]">{err}</p>}
      <div className="mt-6 flex items-center justify-end gap-2"><span className={`mr-auto text-[13.5px] ${MUTED}`}>{ids.length} chosen</span><button type="button" onClick={onClose} className="btn-quiet">Cancel</button><button type="button" disabled={busy} onClick={go} className="btn-solid">{busy ? "Creating…" : "Create group"}</button></div>
    </div></Modal>
  );
}

function BroadcastModal({ audiences, onClose, onSend }: { audiences: { key: string; label: string }[]; onClose: () => void; onSend: (a: string, t: string, ack: boolean) => Promise<void> }) {
  const [a, setA] = useState(audiences[0]?.key ?? ""); const [t, setT] = useState(""); const [ack, setAck] = useState(true); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const go = async () => { if (!t.trim()) return setErr("Write the announcement."); setBusy(true); try { await onSend(a, t, ack); } catch (e) { setErr(toFailure(e).message); setBusy(false); } };
  return (
    <Modal label="New broadcast" onClose={onClose} size="md"><div className="p-7">
      <h2 className="text-[22px] font-semibold text-fg">New broadcast</h2>
      <label htmlFor="bc-a" className={`mb-1.5 mt-5 block text-[13.5px] ${MUTED}`}>Send to</label>
      <select id="bc-a" value={a} onChange={(e) => setA(e.target.value)} className={field}>{audiences.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select>
      <textarea value={t} onChange={(e) => { setT(e.target.value); setErr(null); }} rows={5} maxLength={4000} placeholder="Write the announcement" aria-label="Announcement" className={`${field} mt-4 h-auto resize-none py-3`} />
      <label className="mt-4 flex cursor-pointer items-center gap-3 text-[14.5px] text-fg"><input type="checkbox" checked={ack} onChange={(e) => setAck(e.target.checked)} className="h-4 w-4" />Ask everyone to acknowledge</label>
      {err && <p role="alert" className="mt-3 text-[14px] text-[#DE6E78]">{err}</p>}
      <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={onClose} className="btn-quiet">Cancel</button><button type="button" disabled={busy} onClick={go} className="btn-solid">{busy ? "Sending…" : "Send broadcast"}</button></div>
    </div></Modal>
  );
}