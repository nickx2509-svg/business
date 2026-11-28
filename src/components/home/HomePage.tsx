"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUp, Check, EyeOff, GripVertical, Plus, RotateCcw } from "lucide-react";
import { useHome, type Row } from "../../hook/home/useHome";
import { useHomeLayout } from "../../hook/home/useHomeLayout";
import { taskApi } from "../../hook/useTask";
import { del, post, toFailure } from "../../lib/api/api-client";
import { dueText } from "../tasks/taskUi";
import { Avatar } from "../team/teamUi";
import { WIDGETS,resolveLayout,Widget } from "./home.widgets";

const HL = { blue: "#70B8FE", gray: "#E2E4E8", amber: "#C98D51", rose: "#DE6E78" };
const MUTED = "text-[#7F7A69]";
const STAGE: Record<string, { label: string; c: string }> = {
  QUEUED: { label: "Backlog", c: "#8A8D91" }, COMMITTED: { label: "Planned", c: "#A9ACB1" }, IN_FOCUS: { label: "In progress", c: HL.blue }, PROOF_REQUIRED: { label: "Evidence due", c: HL.amber },
  AWAITING_VERIFICATION: { label: "Pending approval", c: HL.amber }, VERIFIED: { label: "Approved", c: HL.gray }, REJECTED: { label: "Rework", c: HL.rose }, CLOSED: { label: "Closed", c: "#5A5D61" },
};
const WHY: Record<string, { label: string; c: string }> = {
  Overdue: { label: "Overdue", c: HL.rose }, "Changes requested": { label: "Rework", c: HL.amber }, "Add proof": { label: "Evidence due", c: HL.amber },
  "Due today": { label: "Due today", c: HL.blue }, "In focus": { label: "In progress", c: HL.gray }, "Up next": { label: "Up next", c: "#8A8D91" },
};
const HEALTH: Record<string, { label: string; c: string }> = { AT_RISK: { label: "At risk", c: HL.rose }, ON_TRACK: { label: "On track", c: HL.blue }, PLANNING: { label: "Planned", c: "#8A8D91" }, PAUSED: { label: "On hold", c: "#8A8D91" }, DONE: { label: "Completed", c: HL.gray } };

const ago = (iso: string) => { const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; };
const pct = (v: number | null | undefined) => (v == null ? "—" : `${v}%`);
const Dot = ({ c }: { c: string }) => <i className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: c }} />;

/* An open section: a small heading, a hairline, then plain rows. No box. */
function Section({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="h-full">
      <div className="flex items-center gap-3 border-b border-line pb-3"><h2 className="flex-1 text-[14px] font-semibold text-fg">{title}</h2>{action}</div>
      {children}
    </section>
  );
}
const Empty = ({ text }: { text: string }) => <p className={`py-8 text-[14px] ${MUTED}`}>{text}</p>;
const more = (href: string, label = "View all") => <Link href={href} className={`flex items-center gap-1 text-[13px] ${MUTED} transition-colors hover:text-fg`}>{label}<ArrowRight size={13} /></Link>;
const Line = ({ value, c }: { value: number; c: string }) => <span className="block h-px w-full bg-line-strong"><span className="block h-px transition-[width] duration-500" style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: c, height: 2, marginTop: -0.5 }} /></span>;

export default function HomePage({ slug }: { slug: string }) {
  const h = useHome();
  const lay = useHomeLayout();
  const router = useRouter();
  const path = usePathname();
  const edit = useSearchParams().get("edit") === "1";
  const [order, setOrder] = useState<string[]>([]);
  const [hidden, setHidden] = useState<string[]>([]);
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [removing, setRemoving] = useState(false);
  const d = h.data;

  useEffect(() => { if (!d || !lay.layout) return; const r = resolveLayout(d.meRole, lay.layout.order, lay.layout.hidden); setOrder(r.ordered); setHidden(r.hidden); }, [d?.meRole, lay.layout]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);
  const run = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); setToast(ok); h.reload(); } catch (e) { setToast(toFailure(e).message); } };
  const visible = useMemo(() => order.filter((i) => edit || !hidden.includes(i)), [order, hidden, edit]);

  if (h.loading || !lay.layout) return <div className="page-width px-5 pt-2 md:px-10" aria-busy="true"><div className="mb-12 h-14 w-72 animate-pulse rounded bg-active" /><div className="grid gap-12 md:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-40 animate-pulse rounded bg-active/60" />)}</div></div>;
  if (!d) return <div className="page-width px-5 pt-6 md:px-10"><div className="py-16 text-center"><p className="text-[16px] text-fg">Could not load Home</p><p className={`mt-1 text-[14px] ${MUTED}`}>{h.error}</p><button type="button" onClick={h.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const staff = d.meRole !== "EMPLOYEE";
  const n = d.numbers;
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const summary = [staff && d.reviewTotal > 0 && `${d.reviewTotal} pending your approval`, n.overdue > 0 && `${n.overdue} overdue`, n.dueToday > 0 && `${n.dueToday} due today`].filter(Boolean).join(" · ") || "Nothing needs your attention right now.";
  const total = Object.values(d.statuses).reduce((a, b) => a + b, 0);

  const taskRow = (t: Row, extra?: React.ReactNode) => (
    <li key={t.id}><Link href={`/${slug}/tasks/${t.id}`} className="group relative flex items-center gap-4 py-3.5">
      <span aria-hidden="true" className="absolute -inset-x-3 inset-y-0 -z-10 rounded-lg transition-colors group-hover:bg-hover" />
      <span className="min-w-0 flex-1"><span className="flex items-baseline gap-2.5"><span className={`font-mono text-[11.5px] ${MUTED}`}>{t.key}</span><span className="truncate text-[14.5px] text-fg">{t.title}</span></span><span className={`mt-0.5 block text-[12.5px] ${MUTED}`}>{t.assignee}</span></span>{extra}
    </Link></li>
  );

  const body = (id: string): React.ReactNode => {
    switch (id) {
      case "scorecard": {
        const hl = d.health;
        const k = staff
          ? [{ k: "Delivery reliability", v: pct(hl?.onTimeRate), s: "approved by the due date", m: hl?.onTimeRate ?? null, c: HL.blue }, { k: "First-pass yield", v: pct(hl?.firstPassRate), s: "approved without rework", m: hl?.firstPassRate ?? null, c: HL.gray }, { k: "Approval backlog", v: String(n.waiting), s: d.attention.stuck.length ? `${d.attention.stuck.length} waiting over 24 h` : "nothing aging", m: null, c: HL.amber }, { k: "Overdue", v: String(n.overdue), s: "past their due date", m: null, c: n.overdue ? HL.rose : HL.gray }]
          : [{ k: "Assigned to me", v: String(n.mine), s: "active items", m: null, c: HL.blue }, { k: "Due today", v: String(n.dueToday), s: "to complete today", m: null, c: HL.gray }, { k: "Awaiting approval", v: String(n.waiting), s: "submitted", m: null, c: HL.amber }, { k: "Overdue", v: String(n.overdue), s: "past their due date", m: null, c: n.overdue ? HL.rose : HL.gray }];
        return (
          <dl className="grid grid-cols-2 gap-y-8 lg:grid-cols-4">
            {k.map((t, i) => (
              <div key={t.k} className={`pr-6 ${i ? "lg:border-l lg:border-line lg:pl-8" : ""}`}>
                <dt className={`text-[12.5px] ${MUTED}`}>{t.k}</dt>
                <dd className="tabular mt-2 text-[28px] font-semibold leading-none tracking-tight text-fg">{t.v}</dd>
                <p className={`mb-2.5 mt-1.5 text-[12.5px] ${MUTED}`}>{t.s}</p>
                {t.m !== null ? <Line value={t.m} c={t.c} /> : <span className="block h-px w-full bg-line-strong"><span className="block w-6" style={{ height: 2, marginTop: -0.5, background: t.c }} /></span>}
              </div>
            ))}
          </dl>
        );
      }
      case "bulletin": {
        const a = d.announcement;
        if (!a) return null;
        return (
          <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-l-2 py-1 pl-5" style={{ borderColor: HL.amber }}>
            <div className="min-w-0 flex-1 basis-80">
              <p className={`text-[12px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>Bulletin · {a.title}</p>
              <p className="mt-1.5 text-[15.5px] leading-6 text-fg">{a.text}</p>
              <p className={`mt-1 text-[12.5px] ${MUTED}`}>{a.from} · {ago(a.at)}{a.total > 0 && ` · ${a.acked} of ${a.total} acknowledged`}</p>
            </div>
            <div className="flex items-center gap-1">
              {a.needsAck && <button type="button" onClick={() => run(() => post(`/api/messenger/messages/${a.msgId}/ack`), "Acknowledged")} className="btn-solid">Acknowledge</button>}
              <Link href={`/${slug}/messenger?c=${a.convId}`} className="btn-quiet">Open</Link>
              {a.canRemove && (removing
                ? <><button type="button" onClick={() => run(async () => { await del(`/api/messenger/messages/${a.msgId}`); setRemoving(false); }, "Bulletin removed")} className="btn-solid">Remove for everyone</button><button type="button" onClick={() => setRemoving(false)} className="btn-quiet">Cancel</button></>
                : <button type="button" onClick={() => setRemoving(true)} className="btn-quiet" style={{ color: HL.rose }}>Remove</button>)}
            </div>
          </div>
        );
      }
      case "priorities":
        return <Section title="Priorities" action={more(`/${slug}/tasks`)}>{d.focus.length === 0 ? <Empty text="No open priorities. You are up to date." /> : <ul className="divide-y divide-line">{d.focus.map((t) => { const w = WHY[t.why] ?? WHY["Up next"]; return taskRow(t, <span className="flex shrink-0 items-center gap-2 text-[12.5px]" style={{ color: w.c }}><Dot c={w.c} />{w.label}</span>); })}</ul>}</Section>;
      case "approvals":
        if (!staff) return null;
        return <Section title={`Pending approval${d.reviewTotal ? ` · ${d.reviewTotal}` : ""}`} action={more(`/${slug}/tasks?filter=review`)}>{d.review.length === 0 ? <Empty text="Nothing is waiting for you." /> : <ul className="divide-y divide-line">{d.review.map((t) => taskRow(t, <button type="button" onClick={(e) => { e.preventDefault(); run(() => taskApi.transition(t.id, "verify"), "Approved"); }} className="btn-solid !h-9">Approve</button>))}</ul>}</Section>;
      case "exceptions": {
        const x = d.attention;
        if (!x.overdue.length && !x.stuck.length && !x.gaps.length) return null;
        const band = (c: string, t: string) => <p className="flex items-center gap-2 pt-5 text-[12.5px] font-medium" style={{ color: c }}><Dot c={c} />{t}</p>;
        return (
          <Section title="Exceptions">
            {x.overdue.length > 0 && <div>{band(HL.rose, `Overdue · ${n.overdue}`)}<ul className="divide-y divide-line">{x.overdue.map((t) => taskRow(t, <span className="shrink-0 text-[12.5px]" style={{ color: HL.rose }}>{dueText(t.dueAt)}</span>))}</ul></div>}
            {x.stuck.length > 0 && <div>{band(HL.amber, "Aging approvals")}<ul className="divide-y divide-line">{x.stuck.map((t) => taskRow(t, <span className={`shrink-0 text-[12.5px] ${MUTED}`}>{t.hours >= 48 ? `${Math.floor(t.hours / 24)} days` : `${t.hours} h`} waiting</span>))}</ul></div>}
            {x.gaps.length > 0 && <div>{band(HL.gray, "Structure gaps")}<ul className="divide-y divide-line">{x.gaps.map((g) => <li key={g.kind + g.name}><Link href={`/${slug}${g.href}`} className="group relative flex items-center gap-3 py-3.5"><span aria-hidden="true" className="absolute -inset-x-3 inset-y-0 -z-10 rounded-lg group-hover:bg-hover" /><span className="flex-1 text-[14.5px] text-fg">{g.name}</span><span className={`text-[12.5px] ${MUTED}`}>{g.kind === "department" ? "No head" : "No lead"}</span></Link></li>)}</ul></div>}
          </Section>
        );
      }
      case "throughput": {
        const p = d.pulse;
        if (!staff || !p) return null;
        const max = Math.max(1, ...p.created, ...p.completed);
        return (
          <Section title="Throughput">
            <div className="flex h-28 items-end gap-3 pt-5">{p.created.map((c, i) => <div key={i} title={`Week ${i + 1}: ${c} received, ${p.completed[i]} completed`} className="flex h-full flex-1 items-end justify-center gap-1"><span className="w-2 rounded-t-sm bg-active" style={{ height: `${Math.max(4, (c / max) * 100)}%` }} /><span className="w-2 rounded-t-sm" style={{ height: `${Math.max(4, (p.completed[i] / max) * 100)}%`, background: HL.blue }} /></div>)}</div>
            <p className={`flex items-center gap-5 pt-4 text-[12.5px] ${MUTED}`}><span className="flex items-center gap-2"><i className="h-2 w-2 rounded-sm bg-active" />Received</span><span className="flex items-center gap-2"><Dot c={HL.blue} />Completed</span><span className="ml-auto">8 weeks</span></p>
          </Section>
        );
      }
      case "portfolio":
        return <Section title="Portfolio" action={more(`/${slug}/projects`)}>{d.projects.length === 0 ? <Empty text="No active projects." /> : <ul className="divide-y divide-line">{d.projects.map((p) => { const hh = HEALTH[p.health] ?? HEALTH.PLANNING; return (
          <li key={p.id}><Link href={`/${slug}/projects/${p.id}`} className="group relative block py-3.5"><span aria-hidden="true" className="absolute -inset-x-3 inset-y-0 -z-10 rounded-lg group-hover:bg-hover" />
            <span className="flex items-center gap-3"><span className="min-w-0 flex-1 truncate text-[14.5px] text-fg">{p.name}</span><span className="flex items-center gap-1.5 text-[12.5px]" style={{ color: hh.c }}><Dot c={hh.c} />{hh.label}</span></span>
            <span className="mt-2.5 flex items-center gap-3"><span className="flex-1"><Line value={p.progress} c={hh.c} /></span><span className={`tabular w-9 text-right text-[12.5px] ${MUTED}`}>{p.progress}%</span></span>
            {p.reason && <span className="mt-1.5 block text-[12.5px]" style={{ color: HL.rose }}>{p.reason}</span>}</Link></li>); })}</ul>}</Section>;
      case "schedule":
        return <Section title="Today’s schedule" action={more(`/${slug}/meetings`)}>{d.meetings.length === 0 ? <Empty text="No meetings today." /> : <ul className="divide-y divide-line">{d.meetings.map((m) => <li key={m.id}><Link href={`/${slug}/meetings/${m.id}`} className="group relative flex items-center gap-4 py-3.5"><span aria-hidden="true" className="absolute -inset-x-3 inset-y-0 -z-10 rounded-lg group-hover:bg-hover" /><span className="tabular w-[68px] shrink-0 text-[14px] font-semibold text-fg" suppressHydrationWarning>{m.live ? <span style={{ color: HL.rose }}>Live</span> : new Date(m.startAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span><span className="min-w-0 flex-1 truncate text-[14.5px] text-fg">{m.title}</span><span className={`text-[12.5px] ${MUTED}`}>{m.durationMin} min</span></Link></li>)}</ul>}</Section>;
      case "stages":
        return <Section title="Work by stage">{total === 0 ? <Empty text="No work items yet." /> : <div className="pt-4"><span className="flex h-1.5 gap-px overflow-hidden rounded-full">{Object.entries(d.statuses).map(([s, c]) => <span key={s} title={`${STAGE[s]?.label ?? s}: ${c}`} style={{ width: `${(c / total) * 100}%`, background: STAGE[s]?.c ?? "#8A8D91" }} />)}</span>
          <ul className="mt-4 space-y-2">{Object.entries(d.statuses).sort((a, b) => b[1] - a[1]).map(([s, c]) => <li key={s} className="flex items-center gap-3 text-[13.5px]"><Dot c={STAGE[s]?.c ?? "#8A8D91"} /><span className={`flex-1 ${MUTED}`}>{STAGE[s]?.label ?? s}</span><span className="tabular text-fg">{c}</span></li>)}</ul></div>}</Section>;
      case "capacity": {
        if (!staff || !d.workload.length) return null;
        const max = Math.max(1, ...d.workload.map((p) => p.open));
        return <Section title={d.meRole === "ADMIN" ? "Capacity by person" : "Team capacity"}><ul className="divide-y divide-line">{d.workload.map((p) => <li key={p.id} className="flex items-center gap-3.5 py-3"><Avatar name={p.name} size={28} /><span className="min-w-0 flex-1"><span className="block truncate text-[14px] text-fg">{p.name}</span><span className="mt-1.5 block"><Line value={(p.open / max) * 100} c={p.overdue ? HL.rose : HL.blue} /></span></span><span className={`w-16 text-right text-[12.5px] ${MUTED}`}>{p.open} active{p.overdue > 0 && <span className="block" style={{ color: HL.rose }}>{p.overdue} late</span>}</span></li>)}</ul></Section>;
      }
      case "deptcap":
        if (d.meRole !== "ADMIN" || !d.deptLoad.length) return null;
        return <Section title="Capacity by department" action={more(`/${slug}/departments`)}><ul className="divide-y divide-line">{d.deptLoad.map((x) => <li key={x.id} className="flex items-center gap-3 py-3.5"><span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-fg">{x.name}</span><span className={`text-[12.5px] ${MUTED}`}>{x.people} people</span></span><span className={`text-right text-[12.5px] ${MUTED}`}>{x.open} active{x.overdue > 0 && <span className="block" style={{ color: HL.rose }}>{x.overdue} late</span>}</span></li>)}</ul></Section>;
      case "licenses": {
        const p = d.plan;
        if (!p) return null;
        const near = p.used >= p.max - 1;
        return <Section title="Licenses" action={more(`/${slug}/settings?tab=billing`, "Manage")}><div className="pt-4"><p className="flex items-baseline gap-2"><span className="tabular text-[24px] font-semibold text-fg">{p.used}</span><span className={`text-[13.5px] ${MUTED}`}>of {p.max} seats</span></p><div className="mt-3"><Line value={(p.used / Math.max(1, p.max)) * 100} c={near ? HL.amber : HL.blue} /></div>{near && <p className="mt-3 text-[12.5px]" style={{ color: HL.amber }}>Seats are almost used up.</p>}</div></Section>;
      }
      case "setup": {
        const s = d.setup;
        if (!s || s.doneCount >= s.steps.length) return null;
        return <Section title="Getting started"><p className={`pt-3 text-[12.5px] ${MUTED}`}>{s.doneCount} of {s.steps.length} completed</p><ul className="pt-2">{s.steps.map((x) => <li key={x.id}><Link href={`/${slug}${x.href}`} className="group relative flex items-center gap-3 py-2.5"><span aria-hidden="true" className="absolute -inset-x-3 inset-y-0 -z-10 rounded-lg group-hover:bg-hover" /><span className={`flex h-4.5 w-4.5 h-[18px] w-[18px] shrink-0 items-center justify-center rounded-full border ${x.done ? "border-transparent" : "border-line-strong"}`} style={x.done ? { background: HL.blue } : undefined}>{x.done && <Check size={11} strokeWidth={3} className="text-[#1F1F1F]" />}</span><span className={`text-[14px] ${x.done ? `${MUTED} line-through` : "text-fg"}`}>{x.label}</span></Link></li>)}</ul></Section>;
      }
      case "activity":
        return <Section title="Activity">{d.activity.length === 0 ? <Empty text="No recent activity." /> : <ul className="divide-y divide-line">{d.activity.map((a, i) => <li key={i} className="py-3"><p className="text-[13.5px] leading-5 text-fg"><span className="font-medium">{a.who}</span> <span className={MUTED}>{a.text}</span>{a.task && <span className={`font-mono text-[11.5px] ${MUTED}`}> {a.task}</span>}</p><p className={`mt-0.5 text-[12px] ${MUTED}`} suppressHydrationWarning>{ago(a.at)}</p></li>)}</ul>}</Section>;
      default: return null;
    }
  };

  /* ---------------- editing (unchanged behaviour) ---------------- */
  const title = (id: string) => WIDGETS.find((w) => w.id === id)?.title ?? id;
  const wide = (id: string) => ["scorecard", "bulletin"].includes(id);
  const move = (id: string, dir: -1 | 1) => setOrder((o) => { const i = o.indexOf(id), j = i + dir; if (j < 0 || j >= o.length) return o; const c = [...o]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const drop = (target: string) => { if (!drag || drag === target) return; setOrder((o) => { const c = o.filter((x) => x !== drag); c.splice(c.indexOf(target), 0, drag); return c; }); setDrag(null); setOver(null); };

  const cell = (id: string) => {
    const node = body(id);
    const isHidden = hidden.includes(id);
    if (!node && !edit) return null;
    return (
      <div key={id} className={`relative ${wide(id) ? "lg:col-span-2" : ""} ${edit && drag === id ? "opacity-40" : ""}`}
        draggable={edit} onDragStart={(e) => { e.dataTransfer.setData("text/plain", id); setDrag(id); }} onDragEnd={() => { setDrag(null); setOver(null); }}
        onDragOver={(e) => { if (edit) { e.preventDefault(); setOver(id); } }} onDrop={(e) => { e.preventDefault(); drop(id); }}
        style={edit ? { outline: `1px dashed ${over === id && drag !== id ? HL.blue : "rgba(127,122,105,.5)"}`, outlineOffset: 10, borderRadius: 12 } : undefined}>
        {edit && (
          <div className="absolute -top-3 right-0 z-10 flex items-center gap-0.5 rounded-lg bg-raised p-1 shadow-pop">
            <span className={`flex h-8 w-8 cursor-grab items-center justify-center ${MUTED}`} aria-hidden="true"><GripVertical size={17} /></span>
            <span className="px-1.5 text-[13px] text-fg">{title(id)}</span>
            <button type="button" onClick={() => move(id, -1)} aria-label={`Move ${title(id)} up`} className="btn-quiet !h-8 !w-8 !px-0"><ArrowUp size={16} /></button>
            <button type="button" onClick={() => move(id, 1)} aria-label={`Move ${title(id)} down`} className="btn-quiet !h-8 !w-8 !px-0"><ArrowDown size={16} /></button>
            <button type="button" onClick={() => setHidden((x) => (isHidden ? x.filter((i) => i !== id) : [...x, id]))} className="btn-quiet !h-8 !px-2.5 text-[13px]">{isHidden ? <><Plus size={15} /> Show</> : <><EyeOff size={15} /> Hide</>}</button>
          </div>
        )}
        <div className={edit ? `pointer-events-none select-none ${isHidden ? "opacity-35" : ""}` : ""}>{node ?? <p className={`py-8 text-[14px] ${MUTED}`}>{title(id)} has nothing to show right now.</p>}</div>
      </div>
    );
  };

  return (
    <div className="page-width page-pad px-5 pb-28 pt-6 md:px-10">
      <header className="mb-14 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className={`text-[12.5px] ${MUTED}`}>{today}</p>
          <h1 className="mt-2 text-[28px] font-semibold tracking-tight text-fg">{hello}, {d.firstName}</h1>
          <p className={`mt-2 text-[15px] ${MUTED}`}>{summary}</p>
        </div>
        {edit && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-raised p-2">
            <p className={`px-3 text-[13.5px] ${MUTED}`}>Drag sections to reorder</p>
            <button type="button" onClick={async () => { try { await lay.reset(); setToast("Home reset to the default layout"); } catch (e) { setToast(toFailure(e).message); } }} className="btn-quiet"><RotateCcw size={16} /> Reset</button>
            <button type="button" onClick={async () => { try { await lay.save(order, hidden); setToast("Layout saved"); router.replace(path); } catch (e) { setToast(toFailure(e).message); } }} className="btn-solid">Done</button>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-x-16 gap-y-14 lg:grid-cols-2">{visible.map(cell)}</div>

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}