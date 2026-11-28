"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, X } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import { Avatar } from "../team/teamUi";
import { DialogForm, Field, areaCls, inputCls } from "../ui/Dialog";
import { meetingApi, type Kind } from "../../hook/meetings/useMeetings";
import { get, toFailure } from "../../lib/api/api-client";
import { KIND_LABEL } from "./meetingUi";

type P = { id: string; name: string; jobTitle: string; role: string; online: boolean };
type Review = { id: string; key: string; title: string; assignee: { id: string; name: string } };
const BLUE = "#70B8FE";
const pad = (n: number) => String(n).padStart(2, "0");
const cap = (r: string) => r.charAt(0) + r.slice(1).toLowerCase();

export default function ScheduleModal({ staff, meId, onClose, onCreated }: { staff: boolean; meId: string; onClose: () => void; onCreated: (id: string) => void }) {
  const s0 = new Date(Date.now() + 30 * 60000); s0.setMinutes(s0.getMinutes() < 30 ? 30 : 60, 0, 0);
  const [kind, setKind] = useState<Kind>("MEETING"); const [title, setTitle] = useState("");
  const [date, setDate] = useState(`${s0.getFullYear()}-${pad(s0.getMonth() + 1)}-${pad(s0.getDate())}`); const [time, setTime] = useState(`${pad(s0.getHours())}:${pad(s0.getMinutes())}`);
  const [duration, setDuration] = useState(30); const [agenda, setAgenda] = useState("");
  const [picked, setPicked] = useState<string[]>([]); const [find, setFind] = useState("");
  const [people, setPeople] = useState<P[] | null>(null); const [peopleErr, setPeopleErr] = useState<string | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]); const [taskId, setTaskId] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({}); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);

  const loadPeople = useCallback(() => { setPeople(null); setPeopleErr(null); get<{ people: P[] }>("/api/messenger/people").then((r) => setPeople(r.people.filter((p) => p.id !== meId))).catch((e) => setPeopleErr(toFailure(e).message)); }, [meId]);
  useEffect(() => { loadPeople(); }, [loadPeople]);
  useEffect(() => { if (staff) get<{ tasks: Review[] }>("/api/tasks?tab=review").then((r) => setReviews(r.tasks)).catch(() => undefined); }, [staff]);

  const kinds: Kind[] = staff ? ["MEETING", "HUDDLE", "VERIFICATION"] : ["MEETING", "HUDDLE"];
  const locked = kind === "VERIFICATION" ? reviews.find((r) => r.id === taskId)?.assignee.id : undefined;
  const shown = useMemo(() => { const n = find.trim().toLowerCase(); return (people ?? []).filter((p) => !n || `${p.name} ${p.jobTitle} ${p.role}`.toLowerCase().includes(n)); }, [people, find]);
  const chosen = (people ?? []).filter((p) => picked.includes(p.id));
  const allOn = shown.length > 0 && shown.every((p) => picked.includes(p.id) || p.id === locked);
  const clear = (k: string) => setErrs((e) => { const n = { ...e }; delete n[k]; return n; });
  const toggle = (id: string) => { if (id === locked) return; clear("people"); setPicked((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])); };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (kind === "VERIFICATION" && !taskId) e.task = "Choose the task to review";
    if (title.trim().length < 2) e.title = "Meeting title is required";
    if (kind !== "VERIFICATION" && !picked.length) e.people = "Choose at least one person to invite";
    const at = new Date(`${date}T${time}`);
    if (Number.isNaN(at.getTime())) e.date = "Choose a valid date and time";
    setErrs(e); if (Object.keys(e).length) return;
    setBusy(true); setErr(null);
    try { onCreated((await meetingApi.create({ kind, title, startAt: at.toISOString(), durationMin: kind === "HUDDLE" ? 15 : duration, invitedIds: picked, taskId: kind === "VERIFICATION" ? taskId : undefined, agenda })).id); }
    catch (x) { setErr(toFailure(x).message); setBusy(false); }
  };

  return (
    <DialogForm title="Schedule a meeting" size="lg" onClose={onClose} onSubmit={submit} busy={busy} error={err} submit="Schedule" footerNote={`${picked.length + (locked && !picked.includes(locked) ? 1 : 0)} invited`}>
      <SlidingTabs label="Meeting type" value={kind} onChange={(k) => { setKind(k); setErrs({}); }} items={kinds.map((k) => ({ id: k, label: KIND_LABEL[k] }))} />
      {kind === "VERIFICATION" && (
        <Field label="Task to review" htmlFor="m-task" error={errs.task}>
          <select id="m-task" value={taskId} onChange={(e) => { setTaskId(e.target.value); clear("task"); const t = reviews.find((r) => r.id === e.target.value); if (t && !title.trim()) setTitle(`Verify: ${t.title}`.slice(0, 80)); }} className={inputCls(!!errs.task)}>
            <option value="">{reviews.length ? "Choose a task waiting for approval" : "No task is waiting for approval"}</option>{reviews.map((t) => <option key={t.id} value={t.id}>{t.key} · {t.title} ({t.assignee.name})</option>)}</select>
        </Field>
      )}
      <Field label="Title" htmlFor="m-title" error={errs.title}><input id="m-title" value={title} onChange={(e) => { setTitle(e.target.value); clear("title"); }} maxLength={80} placeholder="e.g. Weekly operations sync" className={inputCls(!!errs.title)} /></Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Date" htmlFor="m-date" error={errs.date}><input id="m-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls(!!errs.date)} /></Field>
        <Field label="Time" htmlFor="m-time"><input id="m-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputCls()} /></Field>
        <Field label="Length" htmlFor="m-dur"><select id="m-dur" value={kind === "HUDDLE" ? 15 : duration} disabled={kind === "HUDDLE"} onChange={(e) => setDuration(Number(e.target.value))} className={inputCls()}>{[15, 30, 45, 60, 90, 120].map((d) => <option key={d} value={d}>{d} min</option>)}</select></Field>
      </div>

      <Field label="Invite people" error={errs.people}>
        {chosen.length > 0 && <div className="mb-2.5 flex flex-wrap gap-2">{chosen.map((p) => <span key={p.id} className="flex items-center gap-1.5 rounded-full bg-[#3A3A3A] py-1 pl-3 pr-1.5 text-[13.5px] text-white">{p.name}<button type="button" onClick={() => toggle(p.id)} aria-label={`Remove ${p.name}`} className="flex h-5 w-5 items-center justify-center rounded-full text-[#B5B5B5] hover:bg-[#555] hover:text-white"><X size={12} /></button></span>)}</div>}
        <div className="flex gap-2"><input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search by name, position or role" aria-label="Search people" className={inputCls()} />
          {shown.length > 1 && <button type="button" onClick={() => setPicked((l) => (allOn ? l.filter((id) => !shown.some((p) => p.id === id)) : Array.from(new Set([...l, ...shown.map((p) => p.id).filter((id) => id !== locked)]))))} className="h-10 shrink-0 rounded-lg bg-[#4A4A4A] px-3.5 text-[13.5px] font-medium text-white hover:bg-[#5A5A5A]">{allOn ? "Clear" : "Select all"}</button>}</div>
        <div className="mt-2.5 max-h-56 overflow-y-auto rounded-lg bg-[#2A2A2A] p-1">
          {peopleErr ? <div className="px-4 py-7 text-center"><p className="text-[14px] text-[#E5606A]">{peopleErr}</p><button type="button" onClick={loadPeople} className="mt-2 text-[13.5px] text-white underline">Try again</button></div>
            : people === null ? <div className="space-y-1 p-2" aria-busy="true">{[0, 1, 2].map((i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-[#3A3A3A]" />)}</div>
            : shown.length === 0 ? <p className="px-4 py-7 text-center text-[14px] text-[#9A9688]">{people.length ? `No one matches “${find}”.` : "No one else is in this workspace yet."}</p>
            : <ul>{shown.map((p) => { const on = picked.includes(p.id) || p.id === locked; return (
              <li key={p.id}><button type="button" role="checkbox" aria-checked={on} disabled={p.id === locked} onClick={() => toggle(p.id)} className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-[#3A3A3A] disabled:opacity-70">
                <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${on ? "border-transparent" : "border-[#6A6A6A]"}`} style={on ? { background: BLUE } : undefined}>{on && <Check size={13} strokeWidth={3} className="text-[#1F1F1F]" />}</span>
                <Avatar name={p.name} size={30} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-white">{p.name}{p.id === locked && <span className="ml-2 text-[12px] text-[#9A9688]">required</span>}</span><span className="block truncate text-[12.5px] text-[#9A9688]">{p.jobTitle || cap(p.role)}</span></span>
                {p.online && <span className="flex items-center gap-1.5 text-[12px]" style={{ color: BLUE }}><i className="h-1.5 w-1.5 rounded-full" style={{ background: BLUE }} />Active</span>}
              </button></li>); })}</ul>}
        </div>
      </Field>
      <Field label="Agenda" htmlFor="m-ag" hint="Optional"><textarea id="m-ag" value={agenda} onChange={(e) => setAgenda(e.target.value)} maxLength={500} rows={3} className={areaCls()} /></Field>
    </DialogForm>
  );
}