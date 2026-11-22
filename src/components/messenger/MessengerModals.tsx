"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Avatar, Modal, field } from "../team/teamUi";
import { toFailure } from "../../lib/api/api-client";
import type { Audience, Person } from "../../hook/messenger/useMessenger";

const label = "mb-2 block text-[16px] text-fg-secondary";

function Head({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex h-16 shrink-0 items-center border-b border-line px-7">
      <h2 className="flex-1 text-[21px] font-semibold text-fg">{title}</h2>
      <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={20} strokeWidth={1.6} /></button>
    </div>
  );
}
const Foot = ({ onClose, busy, text }: { onClose: () => void; busy: boolean; text: string }) => (
  <div className="flex justify-end gap-3 border-t border-line pt-5">
    <button type="button" onClick={onClose} className="h-12 rounded-lg px-5 text-[16px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
    <button type="submit" disabled={busy} className="h-12 rounded-lg bg-fg px-6 text-[16px] font-medium text-app hover:opacity-90 disabled:opacity-50">{busy ? "Please wait…" : text}</button>
  </div>
);

function Search({ v, set }: { v: string; set: (s: string) => void }) {
  return <input value={v} onChange={(e) => set(e.target.value)} placeholder="Search people" aria-label="Search people" className={`${field} mb-3 h-11 text-[15.5px]`} />;
}
const match = (p: Person, q: string) => !q.trim() || `${p.name} ${p.jobTitle}`.toLowerCase().includes(q.trim().toLowerCase());

/* ---------- one person: starts or opens a direct message ---------- */
export function NewDmModal({ people, onClose, onPick }: { people: Person[]; onClose: () => void; onPick: (id: string) => Promise<void> }) {
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const go = async (id: string) => { try { await onPick(id); onClose(); } catch (e) { setErr(toFailure(e).message); } };
  return (
    <Modal label="New message" onClose={onClose} size="md">
      <Head title="New message" onClose={onClose} />
      <div className="min-h-0 flex-1 overflow-y-auto px-7 py-6">
        <Search v={q} set={setQ} />
        <ul className="max-h-[50vh] overflow-y-auto">
          {people.filter((p) => match(p, q)).map((p) => (
            <li key={p.id}><button type="button" onClick={() => go(p.id)} className="flex w-full items-center gap-4 rounded-lg px-3 py-3 text-left hover:bg-hover">
              <Avatar name={p.name} size={42} online={p.online} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[16.5px] font-medium text-fg">{p.name}</span><span className="block truncate text-[14.5px] text-fg-muted">{p.jobTitle || "No position"}</span></span>
              <span className="text-[14px] text-fg-muted">{p.online ? "Online" : ""}</span>
            </button></li>
          ))}
          {people.filter((p) => match(p, q)).length === 0 && <li className="py-10 text-center text-[15px] text-fg-muted">Nobody matches.</li>}
        </ul>
        {err && <p role="alert" className="mt-3 text-[15px] text-danger">{err}</p>}
      </div>
    </Modal>
  );
}

/* ---------- groups: any member can create one ---------- */
export function NewGroupModal({ people, onClose, onCreate }: { people: Person[]; onClose: () => void; onCreate: (b: { name: string; topic?: string; memberIds: string[] }) => Promise<void> }) {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [q, setQ] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const toggle = (id: string) => { setErr(null); setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) return setErr("Enter a group name of at least 2 characters.");
    if (picked.length === 0) return setErr("Choose at least one person.");
    setBusy(true);
    try { await onCreate({ name, topic, memberIds: picked }); onClose(); } catch (x) { setErr(toFailure(x).message); setBusy(false); }
  };

  return (
    <Modal label="New group" onClose={onClose} size="md">
      <Head title="New group" onClose={onClose} />
      <form onSubmit={submit} noValidate className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-7">
        <div><label htmlFor="g-name" className={label}>Group name</label><input id="g-name" value={name} onChange={(e) => { setName(e.target.value); setErr(null); }} maxLength={50} autoFocus placeholder="e.g. Night shift" className={`${field} h-12 text-[17px]`} /></div>
        <div><label htmlFor="g-topic" className={label}>What is it for? <span className="text-fg-muted">(optional)</span></label><input id="g-topic" value={topic} onChange={(e) => setTopic(e.target.value)} maxLength={120} className={`${field} h-12 text-[16px]`} /></div>
        <div>
          <div className="mb-2 flex items-center justify-between"><span className="text-[16px] text-fg-secondary">Members</span><span className="tabular text-[14.5px] text-fg-muted">{picked.length} chosen</span></div>
          <Search v={q} set={setQ} />
          <ul className="max-h-60 overflow-y-auto rounded-xl border border-line">
            {people.filter((p) => match(p, q)).map((p) => {
              const on = picked.includes(p.id);
              return <li key={p.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(p.id)} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-hover">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-olive bg-olive text-app" : "border-line-strong"}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                <Avatar name={p.name} size={32} /><span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] text-fg">{p.name}</span><span className="block truncate text-[13.5px] text-fg-muted">{p.jobTitle || "No position"}</span></span>
              </button></li>;
            })}
          </ul>
        </div>
        {err && <p role="alert" className="text-[15px] text-danger">{err}</p>}
        <Foot onClose={onClose} busy={busy} text="Create group" />
      </form>
    </Modal>
  );
}

/* ---------- broadcasts: admins and managers ---------- */
export function BroadcastModal({ audiences, onClose, onSend }: { audiences: Audience[]; onClose: () => void; onSend: (b: { audienceKey: string; text: string; requireAck: boolean }) => Promise<void> }) {
  const [key, setKey] = useState(audiences[0]?.key ?? "");
  const [text, setText] = useState("");
  const [ack, setAck] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const groups = Array.from(new Set(audiences.map((a) => a.group)));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (!key) return setErr("Choose who receives this.");
    if (text.trim().length < 2) return setErr("Write a message first.");
    setBusy(true);
    try { await onSend({ audienceKey: key, text, requireAck: ack }); onClose(); } catch (x) { setErr(toFailure(x).message); setBusy(false); }
  };

  return (
    <Modal label="New broadcast" onClose={onClose} size="md">
      <Head title="New broadcast" onClose={onClose} />
      <form onSubmit={submit} noValidate className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-7">
        {audiences.length === 0 ? <p className="text-[16px] text-fg-muted">You have no audience you can broadcast to yet.</p> : (
          <div>
            <label htmlFor="b-aud" className={label}>Send to</label>
            <select id="b-aud" value={key} onChange={(e) => { setKey(e.target.value); setErr(null); }} className={`${field} h-12 text-[16px]`}>
              {groups.map((g) => <optgroup key={g} label={g}>{audiences.filter((a) => a.group === g).map((a) => <option key={a.key} value={a.key}>{a.label}</option>)}</optgroup>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="b-text" className={label}>Message</label>
          <textarea id="b-text" value={text} onChange={(e) => { setText(e.target.value); setErr(null); }} rows={5} maxLength={4000} autoFocus placeholder="What does everyone need to know?" className={`${field} resize-none py-3 text-[16.5px]`} />
        </div>
        <button type="button" role="switch" aria-checked={ack} onClick={() => setAck((v) => !v)} className="flex w-full items-center gap-4 rounded-xl border border-line p-4 text-left">
          <span className="min-w-0 flex-1"><span className="block text-[17px] text-fg">Ask for acknowledgment</span><span className="block text-[15px] text-fg-muted">Each person taps Got it, and you see who has not.</span></span>
          <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ${ack ? "bg-olive" : "bg-active"}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-app transition-all duration-150 ${ack ? "left-[26px]" : "left-1"}`} /></span>
        </button>
        {err && <p role="alert" className="text-[15px] text-danger">{err}</p>}
        <Foot onClose={onClose} busy={busy || audiences.length === 0} text="Send broadcast" />
      </form>
    </Modal>
  );
}