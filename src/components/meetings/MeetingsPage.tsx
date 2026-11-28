"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ChevronDown, Link2, Search, Video, X } from "lucide-react";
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

  if (list.loading) return (
    <div className="page-width px-5 pt-4 md:px-6 font-semibold" aria-busy="true">
      <div className="mb-6 h-10 w-48 animate-pulse rounded-lg bg-[var(--active)]" />
      {Array.from({ length: 4 }).map((_, i) => <div key={i} className="mb-3 h-24 animate-pulse rounded-xl bg-[var(--active)]" />)}
    </div>
  );
  
  if (!d) return (
    <div className="page-width px-5 pt-6 md:px-6 font-semibold">
      <div className="rounded-xl border border-dashed border-[var(--line)] px-4 py-16 text-center">
        <p className="text-[15px] font-bold text-[var(--fg)]">Could not load meetings</p>
        <p className="mt-1 text-[13.5px] font-medium text-[var(--fg-muted)]">{list.error}</p>
        <button type="button" onClick={list.reload} className="mt-4 h-10 rounded-lg bg-[var(--accent)] px-4 text-[13.5px] font-bold text-[var(--on-accent)] hover:opacity-95">Try again</button>
      </div>
    </div>
  );

  const now = d.upcoming.filter((m) => m.live || m.phase === "open");
  const copy = async (m: MeetingItem) => { try { await navigator.clipboard.writeText(`${window.location.origin}/${slug}/meetings/${m.id}`); setToast("Meeting link copied"); } catch { setToast("Could not copy the link"); } };
  const startNow = () => run(async () => { const r = await meetingApi.create({ now: true, kind: "MEETING", title: `${meName.split(" ")[0]}’s meeting` }); go(r.id); });
  const joinCode = async (e: React.FormEvent) => { e.preventDefault(); if (!code.trim()) return; try { go((await meetingApi.lookup(code)).id); } catch (x) { setToast(toFailure(x).message); } };

  const Row = ({ m }: { m: MeetingItem }) => (
    <li className="flex flex-wrap items-center gap-x-5 gap-y-3 px-5 py-4 transition-colors hover:bg-[var(--hover)]">
      <div className="w-20 shrink-0">
        {m.live ? (
          <span className="flex items-center gap-1.5 text-[13.5px] font-extrabold text-[var(--danger)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--danger)]" /> Live
          </span>
        ) : (
          <span className="tabular block text-[18px] font-extrabold leading-none text-[var(--fg)]" suppressHydrationWarning>{clock(m.startAt)}</span>
        )}
        <span className="mt-1 block text-[12px] font-semibold text-[var(--fg-muted)]">{m.durationMin} min</span>
      </div>
      <div className="min-w-0 flex-1 basis-60">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="truncate text-[15px] font-extrabold text-[var(--fg)]">{m.title}</span>
          <KindTag kind={m.kind} />
        </div>
        <p className="mt-0.5 truncate text-[13px] font-medium text-[var(--fg-muted)]">Host: {m.isHost ? "You" : m.hostName}{m.agenda ? ` · ${m.agenda}` : ""}</p>
        {m.task && <p className="mt-0.5 text-[12.5px] font-semibold text-[var(--fg-secondary)]"><span className="font-mono text-[11.5px] text-[var(--fg-muted)]">{m.task.key}</span> {m.task.title}</p>}
      </div>
      <AvatarStack names={m.peopleNames} max={4} size={28} />
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => copy(m)} aria-label={`Copy link for ${m.title}`} title="Copy meeting link" className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--active)] hover:text-[var(--fg)]"><Link2 size={16} strokeWidth={2} /></button>
        {m.isHost && m.phase === "upcoming" && <button type="button" onClick={() => run(() => meetingApi.cancel(m.id), "Meeting cancelled")} aria-label={`Cancel ${m.title}`} title="Cancel meeting" className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--fg-muted)] hover:bg-[var(--danger-soft)] hover:text-[var(--danger)]"><X size={16} strokeWidth={2} /></button>}
        {m.live || m.phase === "open"
          ? <button type="button" onClick={() => go(m.id)} className="flex h-9 items-center gap-2 rounded-lg bg-[var(--accent)] px-4 text-[13.5px] font-bold text-[var(--on-accent)] hover:opacity-95"><Video size={15} strokeWidth={2.2} /> Join</button>
          : <span className="w-24 text-right text-[12.5px] font-medium text-[var(--fg-muted)]" suppressHydrationWarning>{startsIn(m.startAt)}</span>}
      </div>
    </li>
  );

  return (
    <div className="page-width px-5 pb-16 pt-4 md:px-6 font-semibold">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-extrabold tracking-tight text-[var(--fg)]">Meetings</h1>
          <p className="mt-0.5 text-[14px] font-medium text-[var(--fg-secondary)]">Calls linked to the work they are about.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Enhanced Search & Join code input container with subtle blue/themed focus ring */}
          <form onSubmit={joinCode} className="flex items-center rounded-xl border border-[var(--line)] bg-[var(--surface)] p-1 shadow-2xs focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
            <div className="flex items-center pl-2.5 text-[var(--fg-muted)]">
              <Search size={16} strokeWidth={2.2} />
            </div>
            <input 
              value={code} 
              onChange={(e) => setCode(e.target.value)} 
              placeholder="Join with a code..." 
              aria-label="Meeting code" 
              className="h-8 w-36 sm:w-40 bg-transparent px-2.5 text-[13.5px] font-medium text-[var(--fg)] outline-none placeholder:text-[var(--fg-disabled)]" 
            />
            <button 
              type="submit" 
              disabled={!code.trim()} 
              className="h-8 rounded-lg bg-[var(--active)] px-3 text-[13px] font-bold text-[var(--fg)] transition-all hover:bg-[var(--hover)] disabled:opacity-40 disabled:cursor-not-allowed">
              Join
            </button>
          </form>
          <button type="button" onClick={() => setScheduling(true)} className="flex h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-4 text-[13.5px] font-bold text-[var(--fg)] hover:bg-[var(--hover)] transition-all"><CalendarPlus size={16} strokeWidth={2} /> Schedule</button>
          <button type="button" onClick={startNow} className="flex h-10 items-center gap-2 rounded-xl bg-[var(--accent)] px-4 text-[13.5px] font-bold text-[var(--on-accent)] hover:opacity-95 transition-all"><Video size={16} strokeWidth={2.2} /> Start now</button>
        </div>
      </div>

      {now.length > 0 && (
        <section className="mb-6" aria-label="Happening now">
          <h2 className="mb-2.5 text-[15px] font-extrabold uppercase tracking-wider text-[var(--danger)]">Happening now</h2>
          <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--danger-soft)] bg-[var(--surface)] shadow-xs">{now.map((m) => <Row key={m.id} m={m} />)}</ul>
        </section>
      )}

      <div role="tablist" aria-label="Meetings" className="flex gap-1 border-b border-[var(--line)]">
        {([["upcoming", "Upcoming", groups.reduce((n, g) => n + g[1].length, 0)], ["past", "Past", d.past.length]] as const).map(([id, l, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={`-mb-px flex h-10 items-center gap-2 border-b-2 px-3.5 text-[14px] font-bold ${tab === id ? "border-[var(--accent)] text-[var(--fg)]" : "border-transparent text-[var(--fg-muted)] hover:text-[var(--fg)]"}`}>{l}<span className="tabular text-[12.5px] font-semibold text-[var(--fg-muted)]">{n}</span></button>
        ))}
      </div>

      {tab === "upcoming" && (groups.length === 0
        ? <div className="mt-5 rounded-xl border border-dashed border-[var(--line)] px-4 py-16 text-center"><p className="text-[15px] font-bold text-[var(--fg)]">Nothing scheduled</p><p className="mt-1 text-[13.5px] font-medium text-[var(--fg-muted)]">Schedule a meeting, or start one right now.</p></div>
        : groups.map(([day, items]) => (
          <section key={day} className="mt-6" aria-label={day}>
            <h2 className="mb-2.5 text-[14px] font-extrabold uppercase tracking-wider text-[var(--fg-muted)]" suppressHydrationWarning>{day}</h2>
            <ul className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-xs">{items.map((m) => <Row key={m.id} m={m} />)}</ul>
          </section>
        )))}

      {tab === "past" && (d.past.length === 0
        ? <p className="mt-5 rounded-xl border border-dashed border-[var(--line)] px-4 py-14 text-center text-[13.5px] font-medium text-[var(--fg-muted)]">Finished meetings appear here with their notes and action items.</p>
        : <ul className="mt-6 divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--surface)] shadow-xs">
          {d.past.map((m) => {
            const isOpen = open === m.id;
            const todo = m.actions.filter((a) => !a.done).length;
            return (
              <li key={m.id}>
                <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4 text-left transition-colors hover:bg-[var(--hover)]">
                  <ChevronDown size={16} strokeWidth={2} className={`shrink-0 text-[var(--fg-muted)] transition-transform duration-150 ${isOpen ? "" : "-rotate-90"}`} />
                  <span className="min-w-0 flex-1 basis-56"><span className="flex flex-wrap items-center gap-2.5"><span className="truncate text-[15px] font-bold text-[var(--fg)]">{m.title}</span><KindTag kind={m.kind} /></span>
                    <span className="mt-0.5 block text-[13px] font-medium text-[var(--fg-muted)]" suppressHydrationWarning>{dayLabel(m.startAt)} · {clock(m.startAt)} · {m.attended} joined</span></span>
                  {m.actions.length > 0 && <span className="text-[13px] font-bold text-[var(--fg-muted)]">{m.actions.length} action items</span>}
                </button>
                {isOpen && (
                  <div className="space-y-4 border-t border-[var(--line)] bg-[var(--inset)] px-6 py-5">
                    <div><p className="mb-1 text-[12.5px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">Notes</p><p className="whitespace-pre-wrap text-[14px] font-medium leading-6 text-[var(--fg-secondary)]">{m.notes || "No notes were taken."}</p></div>
                    {m.actions.length > 0 && (
                      <div>
                        <p className="mb-2 text-[12.5px] font-bold uppercase tracking-wider text-[var(--fg-muted)]">Action items</p>
                        <ul className="divide-y divide-[var(--line)] rounded-xl border border-[var(--line)] bg-[var(--surface)]">{m.actions.map((a) => <li key={a.id} className="flex items-center gap-3 px-4 py-2.5 text-[13.5px] font-medium"><span className="min-w-0 flex-1 truncate text-[var(--fg)]">{a.text}</span><span className="text-[var(--fg-muted)]">{a.assignee}</span>{a.done && <span className="text-[12.5px] font-bold text-[var(--success)]">Task created</span>}</li>)}</ul>
                        {m.isHost && todo > 0 && <button type="button" onClick={() => run(async () => { const r = await meetingApi.makeTasks(m.id); setToast(r.failed.length ? `${r.created} created. ${r.failed[0].error}` : `${r.created} tasks created`); }, undefined)} className="mt-3 h-9 rounded-lg border border-[var(--line)] bg-[var(--surface)] px-4 text-[13px] font-bold text-[var(--fg)] hover:bg-[var(--hover)]">Create {todo} {todo === 1 ? "task" : "tasks"}</button>}
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>)}

      {scheduling && <ScheduleModal staff={d.meRole !== "EMPLOYEE"} meId={d.meId} onClose={() => setScheduling(false)} onCreated={() => { setScheduling(false); list.reload(); setTab("upcoming"); setToast("Meeting scheduled. Invites sent."); }} />}
      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl border border-[var(--line-strong)] bg-[var(--surface)] px-4 py-2.5 text-[14px] font-bold text-[var(--fg)] shadow-pop flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-[var(--success)]" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}