"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ChevronDown, Link2, Sparkles, Video, X } from "lucide-react";
import { AvatarStack } from "../team/teamUi";
import { DUMMY_TASKS } from "../tasks/tasksData";
import ScheduleModal from "./ScheduleModal";
import {
  KIND_LABEL, ME, addMeeting, allMeetings, clock, dayLabel, firstName, makeCode, peopleFor, startsIn, statusOf,
  type Meeting,
} from "./meetingsData";

type Props = { slug: string; userName: string; userEmail: string; role: string | null | undefined };
type Tab = "upcoming" | "past";

const JOIN_EARLY_MIN = 10;

export default function MeetingsView({ slug, userName, userEmail, role }: Props) {
  const router = useRouter();
  const people = useMemo(() => peopleFor(userName, userEmail, role), [userName, userEmail, role]);
  const nameOf = (id: string) => people.find((p) => p.id === id)?.name ?? "Unknown";

  const [meetings, setMeetings] = useState<Meeting[] | null>(null);
  const [now, setNow] = useState(0);
  const [tab, setTab] = useState<Tab>("upcoming");
  const [scheduling, setScheduling] = useState(false);
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const t = Date.now();
    setNow(t);
    setMeetings(allMeetings(t));
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(id);
  }, [toast]);

  const mine = (meetings ?? []).filter((m) => m.hostId === ME || m.invitedIds.includes(ME));
  const live = mine.filter((m) => statusOf(m, now) === "live");
  const upcoming = mine.filter((m) => statusOf(m, now) === "upcoming").sort((a, b) => a.startAt - b.startAt);
  const past = mine.filter((m) => statusOf(m, now) === "ended").sort((a, b) => b.startAt - a.startAt);
  const verifyCount = upcoming.filter((m) => m.kind === "verification").length;

  const groups = useMemo(() => {
    const map = new Map<string, Meeting[]>();
    upcoming.forEach((m) => {
      const k = dayLabel(m.startAt, now);
      map.set(k, [...(map.get(k) ?? []), m]);
    });
    return Array.from(map.entries());
  }, [upcoming, now]);

  const go = (id: string) => router.push(`/${slug}/meetings/${id}`);

  const startInstant = () => {
    const t = Date.now();
    const m: Meeting = {
      id: `mt-${t}`, code: makeCode(), title: `${firstName(userName)}'s meeting`, kind: "meeting",
      hostId: ME, startAt: t, durationMin: 60, invitedIds: [ME], agenda: "",
    };
    addMeeting(m);
    go(m.id);
  };

  const joinWithCode = (e: React.FormEvent) => {
    e.preventDefault();
    const c = code.trim().toLowerCase();
    if (!c) return;
    const m = mine.find((x) => x.code === c);
    if (!m) return setCodeError("No meeting found with this code.");
    go(m.id);
  };

  const copyLink = async (m: Meeting) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${slug}/meetings/${m.id}`);
      setToast("✨ Meeting link copied to clipboard");
    } catch {
      setToast("Could not copy the link");
    }
  };

  const create = (m: Meeting) => {
    addMeeting(m);
    setMeetings((l) => [...(l ?? []), m]);
    setScheduling(false);
    setTab("upcoming");
    setToast(`🚀 Meeting scheduled! Invites dispatched to ${m.invitedIds.length - 1} ${m.invitedIds.length === 2 ? "person" : "people"}`);
  };

  const cancel = (m: Meeting) => {
    setMeetings((l) => (l ?? []).filter((x) => x.id !== m.id));
    setToast("Meeting cancelled successfully");
  };

  const taskOf = (m: Meeting) => (m.taskId ? DUMMY_TASKS.find((t) => t.id === m.taskId) : undefined);

  const KindPill = ({ m }: { m: Meeting }) => (
    <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11.5px] font-medium tracking-wide shadow-2xs ${m.kind === "verification" ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20" : "bg-surface-secondary text-fg-secondary border border-line-strong"}`}>
      {m.kind === "verification" && <Sparkles size={11} className="shrink-0" />}
      {KIND_LABEL[m.kind]}
    </span>
  );

  const row = (m: Meeting, isLive: boolean) => {
    const canJoin = isLive || now >= m.startAt - JOIN_EARLY_MIN * 60000;
    const task = taskOf(m);
    return (
      <li key={m.id} className="group relative flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4.5 transition-all duration-200 hover:bg-surface-hover/80">
        <div className="w-[84px] shrink-0">
          {isLive ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-2.5 py-1 text-[12.5px] font-bold text-danger border border-danger/20">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
              </span>
              Live
            </span>
          ) : (
            <div>
              <span className="tabular block text-[17px] font-bold tracking-tight text-fg leading-none" suppressHydrationWarning>{clock(m.startAt)}</span>
              <span className="mt-1 block text-[11.5px] font-medium text-fg-muted">{m.durationMin} mins</span>
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1 basis-[240px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="truncate text-[15px] font-semibold text-fg tracking-tight group-hover:text-fg-emphasis transition-colors">{m.title}</span>
            <KindPill m={m} />
          </div>
          <p className="mt-1 truncate text-[13px] font-medium text-fg-muted">
            Host: <span className="text-fg-secondary font-medium">{m.hostId === ME ? "You" : firstName(nameOf(m.hostId))}</span>
            {m.agenda ? ` · ${m.agenda}` : ""}
          </p>
          {task && (
            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-surface-secondary px-2 py-0.5 text-[12px] text-fg-secondary border border-line">
              <span className="font-mono font-semibold text-fg-muted">{task.key}</span>
              <span className="truncate">{task.title}</span>
            </div>
          )}
        </div>

        <div className="hidden sm:block">
          <AvatarStack names={m.invitedIds.map(nameOf)} max={4} size={30} />
        </div>

        <div className="flex items-center gap-2">
          <button type="button" onClick={() => copyLink(m)} aria-label={`Copy link for ${m.title}`} title="Copy meeting link"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-secondary text-fg-muted border border-line transition-all duration-150 hover:bg-surface hover:text-fg hover:border-line-strong hover:scale-105 active:scale-95 shadow-2xs">
            <Link2 size={15} strokeWidth={1.8} />
          </button>
          {!isLive && m.hostId === ME && (
            <button type="button" onClick={() => cancel(m)} aria-label={`Cancel ${m.title}`} title="Cancel meeting"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-secondary text-fg-muted border border-line transition-all duration-150 hover:bg-danger-soft hover:text-danger hover:border-danger/30 hover:scale-105 active:scale-95 shadow-2xs">
              <X size={15} strokeWidth={1.9} />
            </button>
          )}
          {canJoin ? (
            <button type="button" onClick={() => go(m.id)} className="flex h-9 items-center gap-2 rounded-xl bg-fg px-4 text-[13.5px] font-semibold text-app transition-all duration-150 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shadow-sm">
              <Video size={14} strokeWidth={2} /> Join Call
            </button>
          ) : (
            <div className="flex flex-col items-end">
              <span className="rounded-lg bg-surface-secondary px-2.5 py-1 text-[12.5px] font-medium text-fg-muted border border-line" suppressHydrationWarning>{startsIn(m.startAt, now)}</span>
            </div>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="page-width page-pad px-4 sm:px-6 pb-20 pt-4 max-w-7xl mx-auto">
      {/* Header section with sleek layout & prominent CTAs */}
      <div className="mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <h1 className="text-[28px] font-extrabold tracking-tight text-fg">Meetings Hub</h1>
          <p className="mt-1 text-[14.5px] text-fg-muted font-normal">Manage scheduled sessions, live rooms, and actionable project reviews.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={joinWithCode} className="flex items-center gap-1.5 bg-surface p-1 rounded-xl border border-line shadow-2xs">
            <input
              value={code}
              onChange={(e) => { setCode(e.target.value); setCodeError(null); }}
              placeholder="Enter code..."
              aria-label="Meeting code"
              aria-invalid={!!codeError}
              className={`h-9 w-32 sm:w-36 rounded-lg bg-transparent px-3 text-[13.5px] text-fg outline-none placeholder:text-fg-disabled transition-colors`}
            />
            <button type="submit" disabled={!code.trim()} className="h-9 rounded-lg bg-surface-secondary px-3.5 text-[13px] font-semibold text-fg transition-all hover:bg-surface-hover disabled:opacity-40 disabled:cursor-not-allowed">Join</button>
          </form>
          <button type="button" onClick={() => setScheduling(true)} className="flex h-11 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[14px] font-semibold text-fg transition-all duration-150 hover:bg-surface-hover hover:border-fg-muted shadow-2xs">
            <CalendarPlus size={16} strokeWidth={1.8} /> Schedule
          </button>
          <button type="button" onClick={startInstant} className="flex h-11 items-center gap-2 rounded-xl bg-fg px-5 text-[14px] font-semibold text-app transition-all duration-150 hover:opacity-90 hover:scale-[1.02] active:scale-[0.98] shadow-md">
            <Video size={16} strokeWidth={2} /> Start Now
          </button>
        </div>
      </div>
      {codeError && <p role="alert" className="-mt-4 mb-6 text-right text-[13px] font-medium text-danger animate-shake">{codeError}</p>}

      {meetings === null ? (
        <div className="space-y-3.5" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[82px] animate-pulse rounded-2xl bg-surface-secondary border border-line" />)}
        </div>
      ) : (
        <>
          {/* Metrics summary widgets */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 mb-8">
            {[
              { k: "Live Sessions", v: live.length, bad: live.length > 0, desc: live.length ? "Rooms currently active" : "No active calls" },
              { k: "Upcoming Agenda", v: upcoming.length, bad: false, desc: "Scheduled for later" },
              { k: "Verification Reviews", v: verifyCount, bad: false, desc: "Awaiting formal review" },
            ].map((s) => (
              <div key={s.k} className="relative overflow-hidden rounded-2xl border border-line bg-surface p-5 shadow-2xs transition-all hover:border-line-strong">
                <p className="text-[13px] font-medium text-fg-muted">{s.k}</p>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className={`tabular text-[32px] font-extrabold tracking-tight leading-none ${s.bad ? "text-danger animate-pulse" : "text-fg"}`}>{s.v}</p>
                  <span className="text-[12px] font-medium text-fg-disabled">{s.desc}</span>
                </div>
              </div>
            ))}
          </div>

          {live.length > 0 && (
            <section className="mb-8" aria-label="Live now">
              <div className="mb-3 flex items-center gap-2">
                <span className="flex h-2.5 w-2.5 rounded-full bg-danger animate-ping" />
                <h2 className="text-[15px] font-bold text-fg tracking-wide uppercase">Happening Now</h2>
              </div>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-danger/30 bg-surface shadow-md">{live.map((m) => row(m, true))}</ul>
            </section>
          )}

          {/* Navigation tab bar */}
          <div role="tablist" aria-label="Meetings" className="flex gap-2 border-b border-line mb-6">
            {([{ id: "upcoming", label: "Upcoming Schedule", n: upcoming.length }, { id: "past", label: "Past Sessions", n: past.length }] as const).map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`relative -mb-px flex h-11 items-center gap-2.5 border-b-2 px-5 text-[14.5px] font-semibold transition-all duration-150 ${tab === t.id ? "border-fg text-fg" : "border-transparent text-fg-muted hover:text-fg"}`}>
                {t.label} 
                <span className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11.5px] tabular-nums ${tab === t.id ? "bg-fg text-app font-bold" : "bg-surface-secondary text-fg-muted"}`}>{t.n}</span>
              </button>
            ))}
          </div>

          {tab === "upcoming" &&
            (groups.length === 0 ? (
              <div className="my-8 rounded-2xl border border-dashed border-line-strong bg-surface p-12 text-center shadow-2xs">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-secondary text-fg-muted border border-line">
                  <CalendarPlus size={22} strokeWidth={1.7} />
                </div>
                <p className="text-[16px] font-bold text-fg">No meetings scheduled</p>
                <p className="mt-1 text-[13.5px] text-fg-muted">Your calendar is completely clear. Schedule an upcoming session or spin up an instant call.</p>
                <button type="button" onClick={() => setScheduling(true)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-xl bg-fg px-4.5 text-[13.5px] font-semibold text-app shadow-sm hover:opacity-90 transition-all">
                  Schedule a meeting
                </button>
              </div>
            ) : (
              groups.map(([day, list]) => (
                <section key={day} className="mb-6" aria-label={day}>
                  <h2 className="mb-3 text-[13px] font-bold uppercase tracking-wider text-fg-muted px-1" suppressHydrationWarning>{day}</h2>
                  <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs">{list.map((m) => row(m, false))}</ul>
                </section>
              ))
            ))}

          {tab === "past" &&
            (past.length === 0 ? (
              <div className="my-8 rounded-2xl border border-dashed border-line-strong bg-surface p-12 text-center shadow-2xs">
                <p className="text-[15px] font-semibold text-fg">No historical meetings recorded</p>
                <p className="mt-1 text-[13.5px] text-fg-muted">Finished meetings will automatically archive here with comprehensive session notes and action items.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-2xs">
                {past.map((m) => {
                  const isOpen = open === m.id;
                  const actions = m.actions ?? [];
                  return (
                    <li key={m.id} className="transition-colors hover:bg-surface-hover/50">
                      <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-5 py-4.5 text-left">
                        <ChevronDown size={16} strokeWidth={2} className={`shrink-0 text-fg-muted transition-transform duration-200 ${isOpen ? "rotate-0" : "-rotate-90"}`} />
                        <span className="min-w-0 flex-1 basis-[220px]">
                          <span className="flex flex-wrap items-center gap-2.5">
                            <span className="truncate text-[15px] font-semibold text-fg">{m.title}</span>
                            <KindPill m={m} />
                          </span>
                          <span className="mt-0.5 block text-[12.5px] font-medium text-fg-muted" suppressHydrationWarning>
                            {dayLabel(m.startAt, now)} · {clock(m.startAt)} · {(m.attended ?? []).length} participants attended
                          </span>
                        </span>
                        {m.outcome && <span className="text-[12.5px] font-semibold text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2.5 py-0.5 rounded-md border border-amber-500/20">{m.outcome}</span>}
                        {actions.length > 0 && <span className="tabular text-[12.5px] font-medium text-fg-muted bg-surface-secondary px-2.5 py-1 rounded-lg border border-line">{actions.length} action items</span>}
                      </button>

                      {isOpen && (
                        <div className="space-y-4 border-t border-line bg-surface-secondary/50 px-6 py-5 animate-fadeIn">
                          <div>
                            <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wider text-fg-muted">Meeting Notes</p>
                            <div className="rounded-xl border border-line bg-surface p-4">
                              <p className="whitespace-pre-wrap text-[13.5px] leading-relaxed text-fg-secondary">{m.notes || "No official notes were recorded during this session."}</p>
                            </div>
                          </div>
                          {actions.length > 0 && (
                            <div>
                              <p className="mb-2 text-[12px] font-bold uppercase tracking-wider text-fg-muted">Action Items</p>
                              <ul className="divide-y divide-line rounded-xl border border-line bg-surface overflow-hidden shadow-2xs">
                                {actions.map((a) => (
                                  <li key={a.id} className="flex items-center gap-3 px-4 py-3 text-[13.5px]">
                                    <span className="min-w-0 flex-1 truncate text-fg font-medium">{a.text}</span>
                                    <span className="rounded-md bg-surface-secondary px-2 py-0.5 text-[12px] text-fg-muted border border-line">{firstName(nameOf(a.assigneeId))}</span>
                                  </li>
                                ))}
                              </ul>
                              <button type="button" onClick={() => setToast(`✨ Success: ${actions.length} actionable tasks created from meeting items`)} className="mt-3.5 inline-flex h-9 items-center gap-2 rounded-xl border border-line-strong bg-surface px-4 text-[13px] font-semibold text-fg transition-all hover:bg-surface-hover shadow-2xs">
                                Turn into actionable tasks
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ))}
        </>
      )}

      {scheduling && <ScheduleModal people={people.filter((p) => p.id !== ME)} role={role} onClose={() => setScheduling(false)} onCreate={create} />}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-2xl border border-line-strong bg-surface px-5 py-3 text-[13.5px] font-semibold text-fg shadow-xl backdrop-blur-md animate-slideUp">
          {toast}
        </div>
      )}
    </div>
  );
}