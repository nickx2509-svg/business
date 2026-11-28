"use client";

import { useEffect, useRef, useState } from "react";
import { MoreHorizontal, Search } from "lucide-react";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";
import { del, get, patch, toFailure } from "../../lib/api/api-client";

type Chat = { id: string; title: string; updatedAt: string };
const MUTED = "text-[#7F7A69]";
const ago = (iso: string) => { const d = Math.floor((Date.now() - new Date(iso).getTime()) / 864e5); return d <= 0 ? "Today" : d === 1 ? "Yesterday" : d < 7 ? `${d} days ago` : new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(iso)); };

function Row({ c, current, onOpen, onChanged, onGone }: { c: Chat; current: boolean; onOpen: () => void; onChanged: () => void; onGone: () => void }) {
  const menu = useDropdown();
  const [mode, setMode] = useState<"view" | "rename" | "delete">("view");
  const [name, setName] = useState(c.title);
  const [err, setErr] = useState<string | null>(null);
  const run = async (fn: () => Promise<unknown>, after: () => void) => { try { await fn(); after(); } catch (e) { setErr(toFailure(e).message); } };

  if (mode === "rename") return (
    <li className="px-3 py-2"><form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); run(() => patch(`/api/assistant/chats/${c.id}`, { title: name }), () => { setMode("view"); onChanged(); }); }}>
      <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={80} aria-label="Chat name" className="h-10 flex-1 rounded-lg bg-[#2A2A2A] px-3.5 text-[14.5px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]" />
      <button type="submit" className="btn-solid">Save</button><button type="button" onClick={() => setMode("view")} className="btn-quiet">Cancel</button></form>{err && <p className="mt-1 text-[13px] text-[#DE6E78]">{err}</p>}</li>
  );
  if (mode === "delete") return (
    <li className="flex items-center gap-3 px-3 py-3"><p className="flex-1 text-[14.5px] text-fg">Delete “{c.title}”?</p>
      <button type="button" onClick={() => run(() => del(`/api/assistant/chats/${c.id}`), () => { onChanged(); if (current) onGone(); })} className="btn-solid">Delete</button><button type="button" onClick={() => setMode("view")} className="btn-quiet">Cancel</button></li>
  );
  return (
    <li className="group relative">
      <button type="button" onClick={onOpen} className={`flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left transition-colors hover:bg-[#303030] ${current ? "bg-[#2A2A2A]" : ""}`}>
        <span className="min-w-0 flex-1 truncate text-[15px] text-fg">{c.title}</span><span className={`shrink-0 text-[12.5px] ${MUTED}`} suppressHydrationWarning>{ago(c.updatedAt)}</span><span className="w-8" />
      </button>
      <div ref={menu.ref} className="absolute right-2 top-1/2 -translate-y-1/2">
        <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menu.open} aria-label={`Options for ${c.title}`} className={`flex h-8 w-8 items-center justify-center rounded-lg ${MUTED} hover:bg-[#4F4F4F] hover:text-fg`}><MoreHorizontal size={18} /></button>
        {menu.open && <div role="menu" className={`absolute right-0 top-full z-10 mt-1 w-44 ${MENU_PANEL}`}>
          <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setName(c.title); setMode("rename"); }} className={MENU_ITEM}>Rename</button>
          <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setMode("delete"); }} className={MENU_DANGER}>Delete</button></div>}
      </div>
    </li>
  );
}

export default function HistoryModal({ currentId, onOpen, onClose, onGone }: { currentId: string | null; onOpen: (id: string) => void; onClose: () => void; onGone: () => void }) {
  const [q, setQ] = useState("");
  const [chats, setChats] = useState<Chat[] | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const stale = useRef(0);

  useEffect(() => {
    const id = ++stale.current;
    const t = setTimeout(() => get<{ chats: Chat[] }>(`/api/assistant/chats?q=${encodeURIComponent(q)}`).then((r) => id === stale.current && (setChats(r.chats), setErr(null))).catch((e) => id === stale.current && setErr(toFailure(e).message)), q ? 200 : 0);
    return () => clearTimeout(t);
  }, [q, tick]);
  useEffect(() => { const k = (e: KeyboardEvent) => e.key === "Escape" && onClose(); document.addEventListener("keydown", k); return () => document.removeEventListener("keydown", k); }, [onClose]);

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="Chat history" className="relative flex max-h-[70vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl bg-[#232323] shadow-pop">
        <div className="relative shrink-0 border-b border-line p-3">
          <Search size={18} className={`pointer-events-none absolute left-6 top-1/2 -translate-y-1/2 ${MUTED}`} />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search your chats" aria-label="Search chats" className="h-12 w-full rounded-xl bg-[#2A2A2A] pl-11 pr-4 text-[16px] text-fg outline-none placeholder:text-[#7F7A69] focus:ring-2 focus:ring-[#257DE0]" />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2">
          {err ? <p className="px-4 py-10 text-center text-[14.5px] text-[#DE6E78]">{err}</p> : chats === null ? <p className={`px-4 py-10 text-center text-[14.5px] ${MUTED}`}>Loading…</p>
            : chats.length === 0 ? <p className={`px-4 py-10 text-center text-[14.5px] ${MUTED}`}>{q ? "No chats match." : "No chats yet. Ask your first question."}</p>
            : <><p className={`px-3 pb-1 pt-2 text-[12.5px] font-medium ${MUTED}`}>{q ? "Results" : "Recent"}</p><ul>{chats.map((c) => <Row key={c.id} c={c} current={c.id === currentId} onOpen={() => onOpen(c.id)} onChanged={() => setTick((n) => n + 1)} onGone={onGone} />)}</ul></>}
        </div>
      </div>
    </div>
  );
}