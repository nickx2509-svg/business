"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarPlus, ChevronDown, Link2, Video, X } from "lucide-react";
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
    const id = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  /* You only see meetings you host or are invited to (the server must apply the same rule) */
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
    if (!m) return setCodeError("No meeting you can join has this code.");
    go(m.id);
  };

  const copyLink = async (m: Meeting) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/${slug}/meetings/${m.id}`);
      setToast("Meeting link copied");
    } catch {
      setToast("Could not copy the link");
    }
  };

  const create = (m: Meeting) => {
    addMeeting(m);
    setMeetings((l) => [...(l ?? []), m]);
    setScheduling(false);
    setTab("upcoming");
    setToast(`Invites sent to ${m.invitedIds.length - 1} ${m.invitedIds.length === 2 ? "person" : "people"}`);
  };

  const cancel = (m: Meeting) => {
    setMeetings((l) => (l ?? []).filter((x) => x.id !== m.id));
    setToast("Meeting cancelled");
  };

  const taskOf = (m: Meeting) => (m.taskId ? DUMMY_TASKS.find((t) => t.id === m.taskId) : undefined);

  const KindPill = ({ m }: { m: Meeting }) => (
    <span className={`inline-flex h-5 items-center rounded-md px-1.5 text-[11px] font-medium ${m.kind === "verification" ? "bg-st-verified-soft text-st-verified" : "bg-active text-fg-secondary"}`}>
      {KIND_LABEL[m.kind]}
    </span>
  );

  const row = (m: Meeting, isLive: boolean) => {
    const canJoin = isLive || now >= m.startAt - JOIN_EARLY_MIN * 60000;
    const task = taskOf(m);
    return (
      <li key={m.id} className="flex flex-wrap items-center gap-x-5 gap-y-3 px-4 py-4">
        <div className="w-[76px] shrink-0">
          {isLive ? (
            <span className="flex items-center gap-1.5 text-[13px] font-semibold text-danger">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-danger opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-danger" />
              </span>
              Live
            </span>
          ) : (
            <span className="tabular block text-[17px] font-semibold leading-none text-fg" suppressHydrationWarning>{clock(m.startAt)}</span>
          )}
          <span className="mt-1 block text-[12px] text-fg-muted">{m.durationMin} min</span>
        </div>

        <div className="min-w-0 flex-1 basis-[220px]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="truncate text-[14.5px] font-semibold text-fg">{m.title}</span>
            <KindPill m={m} />
          </div>
          <p className="mt-0.5 truncate text-[12.5px] text-fg-muted">
            Host: {m.hostId === ME ? "You" : firstName(nameOf(m.hostId))}
            {m.agenda ? ` · ${m.agenda}` : ""}
          </p>
          {task && (
            <p className="mt-1 text-[12px] text-fg-secondary">
              <span className="font-mono text-fg-muted">{task.key}</span> {task.title}
            </p>
          )}
        </div>

        <AvatarStack names={m.invitedIds.map(nameOf)} max={4} size={26} />

        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => copyLink(m)} aria-label={`Copy link for ${m.title}`} title="Copy meeting link"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg">
            <Link2 size={15} strokeWidth={1.7} />
          </button>
          {!isLive && m.hostId === ME && (
            <button type="button" onClick={() => cancel(m)} aria-label={`Cancel ${m.title}`} title="Cancel meeting"
              className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-danger-soft hover:text-danger">
              <X size={15} strokeWidth={1.8} />
            </button>
          )}
          {canJoin ? (
            <button type="button" onClick={() => go(m.id)} className="flex h-8 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
              <Video size={14} strokeWidth={1.9} /> Join
            </button>
          ) : (
            <span className="w-[84px] text-right text-[12.5px] text-fg-muted" suppressHydrationWarning>{startsIn(m.startAt, now)}</span>
          )}
        </div>
      </li>
    );
  };

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">Meetings</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">Calls linked to the work they are about.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <form onSubmit={joinWithCode} className="flex items-center gap-1.5">
            <input
              value={code}
              onChange={(e) => { setCode(e.target.value); setCodeError(null); }}
              placeholder="Enter code"
              aria-label="Meeting code"
              aria-invalid={!!codeError}
              className={`h-9 w-32 rounded-lg border bg-transparent px-3 text-[13px] text-fg outline-none placeholder:text-fg-disabled focus:border-fg-muted ${codeError ? "border-danger" : "border-line-strong"}`}
            />
            <button type="submit" disabled={!code.trim()} className="h-9 rounded-lg border border-line-strong px-3 text-[13.5px] text-fg transition-colors duration-100 hover:bg-hover disabled:opacity-40 disabled:hover:bg-transparent">Join</button>
          </form>
          <button type="button" onClick={() => setScheduling(true)} className="flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[13.5px] text-fg transition-colors duration-100 hover:bg-hover">
            <CalendarPlus size={15} strokeWidth={1.7} /> Schedule
          </button>
          <button type="button" onClick={startInstant} className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
            <Video size={15} strokeWidth={1.9} /> Start now
          </button>
        </div>
      </div>
      {codeError && <p role="alert" className="-mt-3 mb-4 text-right text-[12.5px] text-danger">{codeError}</p>}

      {meetings === null ? (
        <div className="space-y-3" aria-busy="true">
          {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-[76px] animate-pulse rounded-xl bg-active" />)}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-px overflow-hidden rounded-xl border border-line bg-line">
            {[
              { k: "Live now", v: live.length, bad: live.length > 0 },
              { k: "Upcoming", v: upcoming.length, bad: false },
              { k: "Verification reviews", v: verifyCount, bad: false },
            ].map((s) => (
              <div key={s.k} className="bg-surface px-4 py-3">
                <p className="text-[12.5px] text-fg-muted">{s.k}</p>
                <p className={`tabular mt-1 text-[24px] font-semibold leading-none ${s.bad ? "text-danger" : "text-fg"}`}>{s.v}</p>
              </div>
            ))}
          </div>

          {live.length > 0 && (
            <section className="mt-6" aria-label="Live now">
              <h2 className="mb-2 text-[13.5px] font-semibold text-fg">Happening now</h2>
              <ul className="overflow-hidden rounded-xl border border-danger/40 bg-surface">{live.map((m) => row(m, true))}</ul>
            </section>
          )}

          <div role="tablist" aria-label="Meetings" className="mt-6 flex gap-1 border-b border-line">
            {([{ id: "upcoming", label: "Upcoming", n: upcoming.length }, { id: "past", label: "Past", n: past.length }] as const).map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
                className={`-mb-px flex h-9 items-center gap-2 border-b-2 px-3 text-[13.5px] transition-colors duration-100 ${tab === t.id ? "border-fg text-fg" : "border-transparent text-fg-muted hover:text-fg"}`}>
                {t.label} <span className="tabular text-[12px] text-fg-muted">{t.n}</span>
              </button>
            ))}
          </div>

          {tab === "upcoming" &&
            (groups.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-line px-4 py-16 text-center">
                <p className="text-[14px] text-fg">Nothing scheduled</p>
                <p className="mt-1 text-[13px] text-fg-muted">Schedule a meeting, or start one right now.</p>
                <button type="button" onClick={() => setScheduling(true)} className="mt-4 h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90">Schedule a meeting</button>
              </div>
            ) : (
              groups.map(([day, list]) => (
                <section key={day} className="mt-5" aria-label={day}>
                  <h2 className="mb-2 text-[13px] font-semibold text-fg" suppressHydrationWarning>{day}</h2>
                  <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">{list.map((m) => row(m, false))}</ul>
                </section>
              ))
            ))}

          {tab === "past" &&
            (past.length === 0 ? (
              <p className="mt-5 rounded-xl border border-dashed border-line px-4 py-14 text-center text-[13px] text-fg-muted">Finished meetings appear here with their notes and action items.</p>
            ) : (
              <ul className="mt-5 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                {past.map((m) => {
                  const isOpen = open === m.id;
                  const actions = m.actions ?? [];
                  return (
                    <li key={m.id}>
                      <button type="button" onClick={() => setOpen(isOpen ? null : m.id)} aria-expanded={isOpen} className="flex w-full flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 text-left transition-colors duration-100 hover:bg-hover">
                        <ChevronDown size={15} strokeWidth={1.8} className={`shrink-0 text-fg-muted transition-transform duration-150 ${isOpen ? "" : "-rotate-90"}`} />
                        <span className="min-w-0 flex-1 basis-[200px]">
                          <span className="flex flex-wrap items-center gap-2">
                            <span className="truncate text-[14px] font-medium text-fg">{m.title}</span>
                            <KindPill m={m} />
                          </span>
                          <span className="block text-[12px] text-fg-muted" suppressHydrationWarning>
                            {dayLabel(m.startAt, now)} · {clock(m.startAt)} · {(m.attended ?? []).length} attended
                          </span>
                        </span>
                        {m.outcome && <span className="text-[12.5px] text-st-verified">{m.outcome}</span>}
                        {actions.length > 0 && <span className="tabular text-[12.5px] text-fg-muted">{actions.length} action items</span>}
                      </button>

                      {isOpen && (
                        <div className="space-y-4 border-t border-line bg-inset/40 px-5 py-4">
                          <div>
                            <p className="mb-1 text-[12px] text-fg-muted">Notes</p>
                            <p className="whitespace-pre-wrap text-[13.5px] leading-6 text-fg-secondary">{m.notes || "No notes were taken."}</p>
                          </div>
                          {actions.length > 0 && (
                            <div>
                              <p className="mb-1.5 text-[12px] text-fg-muted">Action items</p>
                              <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                                {actions.map((a) => (
                                  <li key={a.id} className="flex items-center gap-3 px-3 py-2 text-[13px]">
                                    <span className="min-w-0 flex-1 truncate text-fg">{a.text}</span>
                                    <span className="text-fg-muted">{firstName(nameOf(a.assigneeId))}</span>
                                  </li>
                                ))}
                              </ul>
                              <button type="button" onClick={() => setToast(`${actions.length} tasks created (demo)`)} className="mt-2.5 h-8 rounded-lg border border-line-strong px-3 text-[13px] text-fg transition-colors duration-100 hover:bg-hover">
                                Turn into tasks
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
        <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-2 text-[13px] font-medium text-app">{toast}</div>
      )}
    </div>
  );
}