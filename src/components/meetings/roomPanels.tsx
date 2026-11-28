"use client";

import { useEffect, useRef, useState } from "react";
import { FileText, Image as ImageIcon, MicOff, Plus, Send, Trash2 } from "lucide-react";
import { Initial, MUTED, BLUE, field } from "./roomUi";
import { meetingApi, type Detail } from "../../hook/meetings/useMeetings";
import { taskApi, useTask } from "../../hook/useTask";
import type { ChatLine } from "../../hook/meetings/useRoom";
import { toFailure } from "../../lib/api/api-client";

export type PersonState = { id: string; name: string; isHost: boolean; here: boolean; joined: boolean; muted: boolean };

export function PeoplePanel({ people }: { people: PersonState[] }) {
  const inCall = people.filter((p) => p.here), rest = people.filter((p) => !p.here);
  const row = (p: PersonState) => (
    <li key={p.id} className="flex items-center gap-3 rounded-lg px-2 py-2.5">
      <Initial name={p.name} size={36} />
      <span className="min-w-0 flex-1"><span className="block truncate text-[15px] text-[#EDEDED]">{p.name}{p.isHost && <span className={`ml-2 text-[12.5px] ${MUTED}`}>Host</span>}</span>
        <span className="block text-[12.5px]" style={{ color: p.here ? BLUE : "#7F7A69" }}>{p.here ? "In the call" : p.joined ? "Left" : "Not joined yet"}</span></span>
      {p.here && p.muted && <MicOff size={15} className="text-[#DE6E78]" aria-label="Muted" />}
    </li>
  );
  return (
    <div>
      <p className={`mb-1 px-2 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>In the call · {inCall.length}</p><ul>{inCall.map(row)}</ul>
      {rest.length > 0 && <><p className={`mb-1 mt-5 px-2 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>Invited · {rest.length}</p><ul>{rest.map(row)}</ul></>}
    </div>
  );
}

export function ChatPanel({ lines, send }: { lines: ChatLine[]; send: (t: string) => Promise<void> }) {
  const [t, setT] = useState("");
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [lines.length]);
  return (
    <div className="flex h-full min-h-[320px] flex-col">
      <ul className="min-h-0 flex-1 space-y-4 overflow-y-auto pb-3">
        {lines.length === 0 && <li className={`px-4 py-12 text-center text-[13.5px] leading-5 ${MUTED}`}>Messages are visible to people in the call and are not saved afterwards.</li>}
        {lines.map((l) => (
          <li key={l.id} className={l.mine ? "text-right" : ""}>
            <p className={`text-[12px] ${MUTED}`}>{l.mine ? "You" : l.name} · {new Date(l.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</p>
            <p className={`mt-1 inline-block max-w-[88%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2 text-left text-[14.5px] leading-6 text-[#EDEDED] ${l.mine ? "bg-[#2E2E2E]" : "bg-[#232323]"}`}>{l.text}</p>
          </li>
        ))}
        <div ref={end} />
      </ul>
      <form onSubmit={async (e) => { e.preventDefault(); const v = t; setT(""); await send(v).catch(() => setT(v)); }} className="flex gap-2 pt-2">
        <input value={t} onChange={(e) => setT(e.target.value)} maxLength={1000} placeholder="Message everyone" aria-label="Message everyone" className={`${field} h-11`} />
        <button type="submit" disabled={!t.trim()} aria-label="Send" className="btn-solid !px-3"><Send size={17} /></button>
      </form>
    </div>
  );
}

export function WorkPanel({ taskId, say }: { taskId: string; say: (m: string) => void }) {
  const t = useTask(taskId);
  const [pending, setPending] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const d = t.detail;
  if (!d) return <p className={`text-[14.5px] ${MUTED}`}>{t.loading ? "Loading the task…" : t.error ?? "Task not available."}</p>;
  const proofs = d.files.filter((f) => f.kind === "PROOF");
  const run = async (id: string, needsNote: boolean) => {
    if (needsNote && pending !== id) return setPending(id);
    try { await taskApi.transition(d.task.id, id, needsNote ? note : ""); say("Done"); setPending(null); setNote(""); t.refresh(); } catch (e) { say(toFailure(e).message); }
  };
  return (
    <div className="space-y-6">
      <div><p className="font-mono text-[12px] text-[#7F7A69]">{d.task.key}</p><p className="mt-1 text-[17px] font-semibold text-[#EDEDED]">{d.task.title}</p><p className={`mt-1.5 text-[13.5px] ${MUTED}`}>{d.task.assignee.name} · {d.task.status.toLowerCase().replace(/_/g, " ")}</p></div>
      <div>
        <p className={`mb-2 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>Submitted proof</p>
        {proofs.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 px-3 py-7 text-center text-[14px] text-[#7F7A69]">No proof files.</p> : (
          <ul className="space-y-1.5">{proofs.map((f) => <li key={f.id}><a href={taskApi.fileUrl(d.task.id, f.id)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg bg-[#232323] px-3.5 py-3 text-[14.5px] text-[#EDEDED] transition-colors hover:bg-[#2E2E2E]">{f.mime.startsWith("image/") ? <ImageIcon size={17} className="text-[#8C887B]" /> : <FileText size={17} className="text-[#8C887B]" />}<span className="min-w-0 flex-1 truncate">{f.name}</span></a></li>)}</ul>
        )}
      </div>
      {pending ? (
        <div className="space-y-2.5"><textarea autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={1000} placeholder="What needs to change?" aria-label="What needs to change" className={`${field} resize-none py-2.5`} />
          <div className="flex gap-2"><button type="button" onClick={() => setPending(null)} className="btn-quiet flex-1">Cancel</button><button type="button" onClick={() => run(pending, true)} className="btn-solid flex-1">Send back</button></div></div>
      ) : d.actions.length ? <div className="flex flex-wrap gap-2">{d.actions.map((a) => <button key={a.id} type="button" onClick={() => run(a.id, a.needsNote)} className={`flex-1 ${a.tone === "primary" ? "btn-solid" : "btn-quiet"}`}>{a.label}</button>)}</div>
        : <p className={`text-[14px] ${MUTED}`}>Nothing for you to do on this task.</p>}
    </div>
  );
}

export function NotesPanel({ detail, notes, setNotes, refresh, say }: { detail: Detail; notes: string; setNotes: (n: string) => void; refresh: () => void; say: (m: string) => void }) {
  const [text, setText] = useState("");
  const [who, setWho] = useState(detail.members[0]?.id ?? "");
  const first = useRef(true);
  useEffect(() => {
    if (!detail.isHost) return;
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => meetingApi.update(detail.id, { notes }).catch((e) => say(toFailure(e).message)), 800);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [notes]);
  const act = async (fn: () => Promise<unknown>) => { try { await fn(); refresh(); } catch (e) { say(toFailure(e).message); } };

  return (
    <div className="space-y-8">
      <div>
        <label htmlFor="mt-notes" className={`mb-2 block text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>{detail.isHost ? "Notes · saved automatically" : "Notes from the host · live"}</label>
        <textarea id="mt-notes" value={notes} readOnly={!detail.isHost} onChange={(e) => setNotes(e.target.value)} rows={9} maxLength={5000} placeholder={detail.isHost ? "Decisions, numbers, anything worth keeping" : "The host has not written notes yet."} className={`${field} font-detail resize-none py-3 text-[16px] leading-7`} />
      </div>
      <div>
        <p className={`mb-2 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>Action items · {detail.actions.length}</p>
        {detail.actions.length > 0 && <ul className="mb-3 divide-y divide-white/[0.07] rounded-xl bg-[#232323]">{detail.actions.map((a) => (
          <li key={a.id} className="flex items-center gap-2 px-3.5 py-3 text-[14.5px] text-[#EDEDED]"><span className="min-w-0 flex-1 truncate">{a.text}</span><span className={`text-[12.5px] ${MUTED}`}>{a.assignee.split(" ")[0]}</span>
            {a.canRemove && <button type="button" onClick={() => act(() => meetingApi.update(detail.id, { removeAction: a.id }))} aria-label="Remove item" className={`${MUTED} hover:text-[#EDEDED]`}><Trash2 size={15} /></button>}</li>))}</ul>}
        <form onSubmit={(e) => { e.preventDefault(); if (text.trim().length < 2) return; act(async () => { await meetingApi.update(detail.id, { addAction: { text, assigneeId: who } }); setText(""); }); }} className="space-y-2">
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={200} placeholder="Who needs to do what?" aria-label="Action item" className={`${field} h-11`} />
          <div className="flex gap-2"><select value={who} onChange={(e) => setWho(e.target.value)} aria-label="Assign to" className={`${field} h-11 flex-1`}>{detail.members.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
            <button type="submit" disabled={text.trim().length < 2} className="btn-solid"><Plus size={16} /> Add</button></div>
        </form>
        <p className={`mt-2 text-[12.5px] leading-5 ${MUTED}`}>After the call, the host can turn these into tasks.</p>
      </div>
    </div>
  );
}