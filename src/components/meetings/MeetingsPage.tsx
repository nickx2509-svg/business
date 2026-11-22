"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ChevronDown, Link2, Video, X } from "lucide-react";
import { AvatarStack } from "../team/teamUi";
import ScheduleModal from "./ScheduleModal";
import { KindTag, clock, dayLabel, startsIn } from "./meetingUi";
import { meetingApi, useMeetingList, type MeetingItem } from "../../hook/meetings/useMeetings";
import { toFailure } from "../../lib/api/api-client";

export default function MeetingsPage({ slug, meName }: { slug: string; meName: string }) {
  const router = useRouter();
  const list = useMeetingList();
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [scheduling, setScheduling] = useState(false);
  const [code, setCode] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [, tick] = useState(0);

  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(t); }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const go = (id: string) => router.push(`/${slug}/meetings/${id}`);
  const run = async (fn: () => Promise<unknown>, ok?: string) => { try { await fn(); if (ok) setToast(ok); list.reload(); } catch (e) { setToast(toFailure(e).message); } };

  const d = list.data;
  const groups = useMemo(() => {
    const map = new Map<string, MeetingItem[]>();
    (d?.upcoming ?? []).filter((m) => !m.live && m.phase !== "open").forEach((m) => { const k = dayLabel(m.startAt); map.set(k, [...(map.get(k) ?? []), m]); });
    return Array.from(map.entries());
  }, [d]);

  if (list.loading) return <div className="page-width px-5 pt-2 md:px-6" aria-busy="true"><div className="mb-8 h-14 w-56 animate-pulse rounded bg-active" />{Array.from({ length: 4 }).map((_, i) => <div key={i} className="mb-3 h-24 animate-pulse rounded-xl bg-active" />)}</div>;
  if (!d) return <div className="page-width px-5 pt-6 md:px-6"><div className="rounded-2xl border border-dashed border-line px-4 py-16 text-center"><p className="text-[18px] text-fg">Could not load meetings</p><p className="mt-1 text-[15px] text-fg-muted">{list.error}</p><button type="button" onClick={list.reload} className="mt-5 h-11 rounded-lg bg-fg px-5 text-[15px] font-medium text-app">Try again</button></div></div>;

  const now = d.upcoming.filter((m) => m.live || m.phase === "open");
  const copy = async (m: MeetingItem) => { try { await navigator.clipboard.writeText(`${window.location.origin}/${slug}/meetings/${m.id}`); setToast("Meeting link copied"); } catch { setToast("Could not copy the link"); } };
  const startNow = () => run(async () => { const r = await meetingApi.create({ now: true, kind: "MEETING", title: `${meName.split(" ")[0]}’s meeting` }); go(r.id); });
  const joinCode = async (e: React.FormEvent) => { e.preventDefault(); if (!code.trim()) return; try { go((await meetingApi.lookup(code)).id); } catch (x) { setToast(toFailure(x).message); } };

  const Row = ({ m }: { m: MeetingItem }) => (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-6 py-5">
      <div className="w-24 shrink-0">
        {m.live ? <span className="flex items-center gap-2 text-[16px] font-semibold text-clay"><span className="h-2.5 w-2.5 animate-pulse rounded-full bg-clay" /> Live</span>
          : <span className="tabular block text-[22px] font-semibold leading-none text-fg" suppressHydrationWarning>{clock(m.startAt)}</span>}
        <span className="mt-1.5 block text-[15px] text-fg-muted">{m.durationMin} min</span>
      </div>
      <div className="min-w-0 flex-1 basis-60">
        <div className="flex flex-wrap items-center gap-3"><span className="truncate text-[19px] font-semibold text-fg">{m.title}</span><KindTag kind={m.kind} /></div>
        <p className="mt-1 truncate text-[15.5px] text-fg-muted">Host: {m.isHost ? "You" : m.hostName}{m.agenda ? ` · ${m.agenda}` : ""}</p>
        {m.task && <p className="mt-1 text-[15px] text-fg-secondary"><span className="font-mono text-[13.5px] text-fg-muted">{m.task.key}</span> {m.task.title}</p>}
      </div>
      <AvatarStack names={m.peopleNames} max={4} size={30} />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => copy(m)} aria-label={`Copy link for ${m.title}`} title="Copy meeting link" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><Link2 size={18} strokeWidth={1.7} /></button>
        {m.isHost && m.phase === "upcoming" && <button type="button" onClick={() => run(() => meetingApi.cancel(m.id), "Meeting cancelled")} aria-label={`Cancel ${m.title}`} title="Cancel meeting" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-clay-soft hover:text-clay"><X size={18} strokeWidth={1.8} /></button>}
        {m.live || m.phase === "open"
          ? <button type="button" onClick={() => go(m.id)} className="flex h-11 items-center gap-2 rounded-lg bg-olive px-5 text-[16px] font-medium text-app hover:opacity-90"><Video size={17} strokeWidth={1.9} /> Join</button>
          : <span className="w-28 text-right text-[15px] text-fg-muted" suppressHydrationWarning>{startsIn(m.startAt)}</span>}
      </div>
    </li>
  );

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[32px] font-semibold tracking-tight text-fg">Meetings</h1><p className="mt-1 text-[17px] text-fg-muted">Calls linked to the work they are about.</p></div>
        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={joinCode} className="flex gap-2">
            <input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Join with a code" aria-label="Meeting code" className="h-12 w-44 rounded-lg border border-line-strong bg-transparent px-4 text-[16px] text-fg outline-none placeholder:text-fg-disabled focus:border-olive" />
            <button type="submit" disabled={!code.trim()} className="h-12 rounded-lg border border-line-strong px-5 text-[16px] text-fg hover:bg-hover disabled:opacity-40">Join</button>
          </form>
          <button type="button" onClick={() => setScheduling(true)} className="flex h-12 items-center gap-2 rounded-lg border border-line-strong px-5 text-[16px] text-fg hover:bg-hover"><CalendarPlus size={18} strokeWidth={1.7} /> Schedule</button>
          <button type="button" onClick={startNow} className="flex h-12 items-center gap-2 rounded-lg bg-fg px-6 text-[16px] font-medium text-app hover:opacity-90"><Video size={18} strokeWidth={1.9} /> Start now</button>
        </div>
      </div>

      {now.length > 0 && (
        <section className="mb-8" aria-label="Happening now">
          <h2 className="mb-3 text-[19px] font-semibold text-fg">Happening now</h2>
          <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-clay/40 bg-surface">{now.map((m) => <Row key={m.id} m={m} />)}</ul>
        </section>
      )}

      <div role="tablist" aria-label="Meetings" className="flex gap-1 border-b border-line">
        {([["upcoming", "Upcoming", groups.reduce((n, g) => n + g[1].length, 0)], ["past", "Past", d.past.length]] as const).map(([id, l, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`-mb-px flex h-12 items-center gap-2.5 border-b-2 px-4 text-[17px] ${tab === id ? "border-olive font-medium text-fg" : "border-transparent text-fg-muted hover:text-fg"}`}>{l}<span className="tabular text-[15px] text-fg-muted">{n}</span></button>
        ))}
      </div>

      {tab === "upcoming" && (groups.length === 0
        ? <div className="mt-6 rounded-2xl border border-dashed border-line px-4 py-20 text-center"><p className="text-[19px] text-fg">Nothing scheduled</p><p className="mt-1.5 text-[16px] text-fg-muted">Schedule a meeting, or start one right now.</p></div>
        : groups.map(([day, items]) => (
          <section key={day} className="mt-7" aria-label={day}>
            <h2 className="mb-3 text-[18px] font-semibold text-fg" suppressHydrationWarning>{day}</h2>
            <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">{items.map((m) => <Row key={m.id} m={m} />)}</ul>
          </section>
        )))}

      {tab === "past" && (d.past.length === 0
        ? <p className="mt-6 rounded-2xl border border-dashed border-line px-4 py-16 text-center text-[16px] text-fg-muted">Finished meetings appear here with their notes and action items.</p>
        : <ul className="mt-6 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
          {d.past.map((m) => {
            const isOpen = open === m.id;
            const todo = m.actions.filter((a) => !a.done).length;
            return (
              <li key={m.id}>
                <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 px-6 py-5 text-left hover:bg-hover">
                  <ChevronDown size={18} strokeWidth={1.8} className={`shrink-0 text-fg-muted transition-transform duration-150 ${isOpen ? "" : "-rotate-90"}`} />
                  <span className="min-w-0 flex-1 basis-56"><span className="flex flex-wrap items-center gap-3"><span className="truncate text-[18px] font-medium text-fg">{m.title}</span><KindTag kind={m.kind} /></span>
                    <span className="mt-1 block text-[15px] text-fg-muted" suppressHydrationWarning>{dayLabel(m.startAt)} · {clock(m.startAt)} · {m.attended} joined</span></span>
                  {m.actions.length > 0 && <span className="text-[15px] text-fg-muted">{m.actions.length} action items</span>}
                </button>
                {isOpen && (
                  <div className="space-y-5 border-t border-line bg-inset/40 px-8 py-6">
                    <div><p className="mb-1.5 text-[14.5px] text-fg-muted">Notes</p><p className="whitespace-pre-wrap text-[16.5px] leading-7 text-fg-secondary">{m.notes || "No notes were taken."}</p></div>
                    {m.actions.length > 0 && (
                      <div>
                        <p className="mb-2 text-[14.5px] text-fg-muted">Action items</p>
                        <ul className="divide-y divide-line rounded-xl border border-line bg-surface">{m.actions.map((a) => <li key={a.id} className="flex items-center gap-3 px-4 py-3 text-[16px]"><span className="min-w-0 flex-1 truncate text-fg">{a.text}</span><span className="text-fg-muted">{a.assignee}</span>{a.done && <span className="text-[14px] text-olive">Task created</span>}</li>)}</ul>
                        {m.isHost && todo > 0 && <button type="button" onClick={() => run(async () => { const r = await meetingApi.makeTasks(m.id); setToast(r.failed.length ? `${r.created} created. ${r.failed[0].error}` : `${r.created} tasks created`); }, undefined)} className="mt-3 h-11 rounded-lg border border-line-strong px-5 text-[15.5px] text-fg hover:bg-hover">Create {todo} {todo === 1 ? "task" : "tasks"}</button>}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>)}

      {scheduling && <ScheduleModal staff={d.meRole !== "EMPLOYEE"} meId={d.meId} onClose={() => setScheduling(false)} onCreated={() => { setScheduling(false); list.reload(); setTab("upcoming"); setToast("Meeting scheduled. Invites sent."); }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-lg bg-fg px-5 py-3 text-[16px] font-medium text-app">{toast}</div>}
    </div>
  );
}