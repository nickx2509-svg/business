"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { Avatar, Modal, field } from "../team/teamUi";
import { meetingApi, type Kind } from "../../hook/meetings/useMeetings";
import { chatApi, type Person } from "../../hook/messenger/useMessenger";
import { get, toFailure } from "../../lib/api/api-client";
import { KIND_LABEL } from "./meetingUi";

const pad = (n: number) => String(n).padStart(2, "0");
const label = "mb-2 block text-[16px] text-fg-secondary";
type Review = { id: string; key: string; title: string; assignee: { id: string; name: string } };

export default function ScheduleModal({ staff, meId, onClose, onCreated }: { staff: boolean; meId: string; onClose: () => void; onCreated: (id: string) => void }) {
  const start = new Date(Date.now() + 30 * 60000);
  start.setMinutes(start.getMinutes() < 30 ? 30 : 60, 0, 0);

  const [kind, setKind] = useState<Kind>("MEETING");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(`${start.getFullYear()}-${pad(start.getMonth() + 1)}-${pad(start.getDate())}`);
  const [time, setTime] = useState(`${pad(start.getHours())}:${pad(start.getMinutes())}`);
  const [duration, setDuration] = useState(30);
  const [agenda, setAgenda] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [people, setPeople] = useState<Person[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [taskId, setTaskId] = useState("");
  const [find, setFind] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    chatApi.people().then((r) => setPeople(r.people.filter((p) => p.id !== meId))).catch(() => undefined);
    if (staff) get<{ tasks: Review[] }>("/api/tasks?tab=review").then((r) => setReviews(r.tasks)).catch(() => undefined);
  }, [staff, meId]);

  const kinds: Kind[] = staff ? ["MEETING", "HUDDLE", "VERIFICATION"] : ["MEETING", "HUDDLE"];
  const toggle = (id: string) => { setErr(null); setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };
  const shown = people.filter((p) => !find.trim() || `${p.name} ${p.jobTitle}`.toLowerCase().includes(find.trim().toLowerCase()));

  const chooseTask = (id: string) => {
    setTaskId(id);
    const t = reviews.find((r) => r.id === id);
    if (t && !title.trim()) setTitle(`Verify: ${t.title}`.slice(0, 80));
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (kind === "VERIFICATION" && !taskId) return setErr("Choose the task to review.");
    if (title.trim().length < 2) return setErr("Enter a title of at least 2 characters.");
    if (kind !== "VERIFICATION" && picked.length === 0) return setErr("Invite at least one person.");
    const at = new Date(`${date}T${time}`);
    if (Number.isNaN(at.getTime())) return setErr("Choose a valid date and time.");
    setBusy(true);
    try {
      const r = await meetingApi.create({ kind, title, startAt: at.toISOString(), durationMin: duration, invitedIds: picked, taskId: kind === "VERIFICATION" ? taskId : undefined, agenda });
      onCreated(r.id);
    } catch (x) { setErr(toFailure(x).message); setBusy(false); }
  };

  return (
    <Modal label="Schedule a meeting" onClose={onClose} size="md">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-7">
        <h2 className="flex-1 text-[22px] font-semibold text-fg">Schedule a meeting</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={20} strokeWidth={1.6} /></button>
      </div>
      <form onSubmit={submit} noValidate className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-7">
        <div role="radiogroup" aria-label="Type" className="grid gap-0.5 rounded-lg bg-inset p-1" style={{ gridTemplateColumns: `repeat(${kinds.length}, 1fr)` }}>
          {kinds.map((k) => <button key={k} type="button" role="radio" aria-checked={kind === k} onClick={() => { setKind(k); setErr(null); }} className={`h-11 rounded-md text-[15px] ${kind === k ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"}`}>{KIND_LABEL[k]}</button>)}
        </div>

        {kind === "VERIFICATION" && (
          <div>
            <label htmlFor="m-task" className={label}>Task to review</label>
            <select id="m-task" value={taskId} onChange={(e) => chooseTask(e.target.value)} className={`${field} h-12 text-[16px]`}>
              <option value="">{reviews.length ? "Choose a task waiting for verification" : "No task is waiting for verification"}</option>
              {reviews.map((t) => <option key={t.id} value={t.id}>{t.key} · {t.title} ({t.assignee.name})</option>)}
            </select>
            <p className="mt-2 text-[15px] text-fg-muted">The person who did the work is invited automatically.</p>
          </div>
        )}

        <div><label htmlFor="m-title" className={label}>Title</label><input id="m-title" value={title} onChange={(e) => { setTitle(e.target.value); setErr(null); }} maxLength={80} autoFocus placeholder="e.g. Weekly operations sync" className={`${field} h-12 text-[17px]`} /></div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div><label htmlFor="m-date" className={label}>Date</label><input id="m-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={`${field} h-12 text-[16px]`} /></div>
          <div><label htmlFor="m-time" className={label}>Time</label><input id="m-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={`${field} h-12 text-[16px]`} /></div>
          <div><label htmlFor="m-dur" className={label}>Length</label>
            <select id="m-dur" value={kind === "HUDDLE" ? 15 : duration} disabled={kind === "HUDDLE"} onChange={(e) => setDuration(Number(e.target.value))} className={`${field} h-12 text-[16px]`}>
              {[15, 30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}
            </select></div>
        </div>

        <div>
          <div className="mb-2 flex items-center justify-between"><span className="text-[16px] text-fg-secondary">Invite people</span><span className="tabular text-[14.5px] text-fg-muted">{picked.length} chosen</span></div>
          <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search people" aria-label="Search people" className={`${field} mb-3 h-11 text-[15.5px]`} />
          <ul className="max-h-52 overflow-y-auto rounded-xl border border-line">
            {shown.map((p) => { const on = picked.includes(p.id); return (
              <li key={p.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(p.id)} className="flex w-full items-center gap-3.5 px-4 py-2.5 text-left hover:bg-hover">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-olive bg-olive text-app" : "border-line-strong"}`}>{on && <Check size={13} strokeWidth={3} />}</span>
                <Avatar name={p.name} size={32} online={p.online} /><span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] text-fg">{p.name}</span><span className="block truncate text-[13.5px] text-fg-muted">{p.jobTitle || "No position"}</span></span>
              </button></li>); })}
          </ul>
        </div>

        <div><label htmlFor="m-agenda" className={label}>Agenda <span className="text-fg-muted">(optional)</span></label><textarea id="m-agenda" value={agenda} onChange={(e) => setAgenda(e.target.value)} rows={3} maxLength={500} className={`${field} resize-none py-3 text-[16px]`} /></div>

        {err && <p role="alert" className="text-[15px] text-danger">{err}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="h-12 rounded-lg px-5 text-[16px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
          <button type="submit" disabled={busy} className="h-12 rounded-lg bg-fg px-6 text-[16px] font-medium text-app hover:opacity-90 disabled:opacity-50">{busy ? "Scheduling…" : "Schedule"}</button>
        </div>
      </form>
    </Modal>
  );
}