"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowRight, ArrowUp, Check, EyeOff, GripVertical, Plus, RotateCcw } from "lucide-react";
import { useHome, type Row } from "../../hook/home/useHome";
import { useHomeLayout } from "../../hook/home/useHomeLayout";
import { post, toFailure } from "../../lib/api/api-client";
import { dueText } from "../tasks/taskUi";
import { Avatar } from "../team/teamUi";
import { resolveLayout, WIDGETS } from "./home.widgets";
import { taskApi } from "../../hook/useTask";

/* Highlight colours: used only for marks, meters and short labels. Never for buttons. */
const HL = { blue: "#70B8FE", gray: "#E2E4E8", amber: "#C98D51", rose: "#DE6E78" };
const MUTED = "text-[#7F7A69]";

const STAGE: Record<string, { label: string; c: string }> = {
  QUEUED: { label: "Backlog", c: "#8A8D91" }, COMMITTED: { label: "Planned", c: "#A9ACB1" }, IN_FOCUS: { label: "In progress", c: HL.blue },
  PROOF_REQUIRED: { label: "Evidence due", c: HL.amber }, AWAITING_VERIFICATION: { label: "Pending approval", c: HL.amber },
  VERIFIED: { label: "Approved", c: HL.gray }, REJECTED: { label: "Rework", c: HL.rose }, CLOSED: { label: "Closed", c: "#5A5D61" },
};
const WHY: Record<string, { label: string; c: string }> = {
  Overdue: { label: "Overdue", c: HL.rose }, "Changes requested": { label: "Rework requested", c: HL.amber }, "Add proof": { label: "Evidence required", c: HL.amber },
  "Due today": { label: "Due today", c: HL.blue }, "In focus": { label: "In progress", c: HL.gray }, "Up next": { label: "Up next", c: "#8A8D91" },
};
const HEALTH: Record<string, { label: string; c: string }> = {
  AT_RISK: { label: "At risk", c: HL.rose }, ON_TRACK: { label: "On track", c: HL.blue }, PLANNING: { label: "Planned", c: "#8A8D91" }, PAUSED: { label: "On hold", c: "#8A8D91" }, DONE: { label: "Completed", c: HL.gray },
};

const ago = (iso: string) => { const m = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 60000)); return m < 1 ? "just now" : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : `${Math.floor(m / 1440)} d ago`; };
const pct = (v: number | null | undefined) => (v === null || v === undefined ? "—" : `${v}%`);

function Card({ title, action, children }: { title: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="h-full rounded-2xl border border-line bg-surface">
      <div className="flex items-center gap-3 px-6 pb-3 pt-5"><h2 className="flex-1 text-[15px] font-semibold text-fg">{title}</h2>{action}</div>
      {children}
    </section>
  );
}
const Empty = ({ text }: { text: string }) => <p className={`px-6 pb-8 pt-4 text-[14.5px] ${MUTED}`}>{text}</p>;
const more = (href: string, label = "View all") => <Link href={href} className={`flex items-center gap-1.5 text-[13.5px] ${MUTED} hover:text-fg`}>{label}<ArrowRight size={14} /></Link>;
const Dot = ({ c }: { c: string }) => <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: c }} />;

function Meter({ value, c }: { value: number; c: string }) {
  const on = Math.round((Math.max(0, Math.min(100, value)) / 100) * 12);
  return <span aria-hidden="true" className="mt-4 flex gap-1">{Array.from({ length: 12 }).map((_, i) => <i key={i} className={`h-1.5 flex-1 rounded-full ${i < on ? "" : "bg-active"}`} style={i < on ? { background: c } : undefined} />)}</span>;
}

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
  const d = h.data;

  /* load the saved layout into the working copy */
  useEffect(() => {
    if (!d || !lay.layout) return;
    const r = resolveLayout(d.meRole, lay.layout.order, lay.layout.hidden);
    setOrder(r.ordered); setHidden(r.hidden);
  }, [d?.meRole, lay.layout]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const run = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); setToast(ok); h.reload(); } catch (e) { setToast(toFailure(e).message); } };
  const exit = () => router.replace(path);

  if (h.loading || !lay.layout) return <div className="page-width px-5 pt-2 md:px-6" aria-busy="true"><div className="mb-10 h-16 w-80 animate-pulse rounded bg-active" /><div className="grid gap-6 md:grid-cols-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-active" />)}</div></div>;
  if (!d) return <div className="page-width px-5 pt-6 md:px-6"><div className="rounded-2xl border border-line px-4 py-16 text-center"><p className="text-[16px] text-fg">Could not load Home</p><p className={`mt-1 text-[14px] ${MUTED}`}>{h.error}</p><button type="button" onClick={h.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const staff = d.meRole !== "EMPLOYEE";
  const n = d.numbers;
  const open = (id: string) => `/${slug}/tasks?task=${id}`;
  const hour = new Date().getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const today = new Intl.DateTimeFormat(undefined, { weekday: "long", day: "numeric", month: "long" }).format(new Date());
  const scope = d.meRole === "ADMIN" ? "Company overview" : d.meRole === "MANAGER" ? "Team overview" : "My work";
  const summary = [staff && d.reviewTotal > 0 && `${d.reviewTotal} pending your approval`, n.overdue > 0 && `${n.overdue} overdue`, n.dueToday > 0 && `${n.dueToday} due today`].filter(Boolean).join(" · ") || "Nothing needs your attention right now.";
  const total = Object.values(d.statuses).reduce((a, b) => a + b, 0);

  const taskRow = (t: Row, extra?: React.ReactNode) => (
    <li key={t.id}><Link href={open(t.id)} className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-hover">
      <span className="min-w-0 flex-1"><span className="flex items-baseline gap-2.5"><span className={`font-mono text-[12px] ${MUTED}`}>{t.key}</span><span className="truncate text-[14.5px] font-medium text-fg">{t.title}</span></span>
        <span className={`mt-0.5 block text-[13px] ${MUTED}`}>{t.assignee}</span></span>{extra}
    </Link></li>
  );

  /* ---------------- widget bodies. null = nothing to show ---------------- */
  const body = (id: string): React.ReactNode => {
    switch (id) {
      case "scorecard": {
        const hl = d.health;
        const tiles = staff ? [
          { k: "Delivery reliability", v: pct(hl?.onTimeRate), cap: "Approved by the due date · 30 days", m: hl?.onTimeRate ?? null, c: HL.blue },
          { k: "First-pass yield", v: pct(hl?.firstPassRate), cap: "Approved without rework · 30 days", m: hl?.firstPassRate ?? null, c: HL.gray },
          { k: "Approval backlog", v: String(n.waiting), cap: d.attention.stuck.length ? `${d.attention.stuck.length} waiting over 24 hours` : "Nothing aging", m: null, c: HL.amber },
          { k: "Overdue exposure", v: String(n.overdue), cap: "Items past their due date", m: null, c: n.overdue ? HL.rose : HL.gray },
        ] : [
          { k: "Assigned to me", v: String(n.mine), cap: "Active items", m: null, c: HL.blue },
          { k: "Due today", v: String(n.dueToday), cap: "To complete today", m: null, c: HL.gray },
          { k: "Awaiting approval", v: String(n.waiting), cap: "Submitted, not yet reviewed", m: null, c: HL.amber },
          { k: "Overdue", v: String(n.overdue), cap: "Past their due date", m: null, c: n.overdue ? HL.rose : HL.gray },
        ];
        return (
          <Card title={scope} action={more(`/${slug}/reports`, "Reports")}>
            <div className="grid grid-cols-2 divide-line border-t border-line lg:grid-cols-4 lg:divide-x">
              {tiles.map((t, i) => (
                <div key={t.k} className={`px-6 py-6 ${i % 2 ? "border-l border-line lg:border-l-0" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""}`}>
                  <p className={`flex items-center gap-2 text-[13.5px] ${MUTED}`}><Dot c={t.c} />{t.k}</p>
                  <p className="tabular mt-3 text-[34px] font-semibold leading-none tracking-tight text-fg">{t.v}</p>
                  <p className={`mt-2 text-[13px] ${MUTED}`}>{t.cap}</p>
                  {t.m !== null && <Meter value={t.m} c={t.c} />}
                </div>
              ))}
            </div>
            {staff && (
              <dl className="grid grid-cols-3 border-t border-line">
                {[["Work in progress", String(n.open)], ["Due today", String(n.dueToday)], ["Avg. cycle time", hl?.avgDaysToFinish == null ? "—" : `${hl.avgDaysToFinish} days`]].map(([k, v], i) => (
                  <div key={k} className={`px-6 py-4 ${i ? "border-l border-line" : ""}`}><dt className={`text-[12.5px] ${MUTED}`}>{k}</dt><dd className="tabular mt-0.5 text-[16px] font-semibold text-fg">{v}</dd></div>
                ))}
              </dl>
            )}
          </Card>
        );
      }
      case "bulletin": {
        const a = d.announcement;
        if (!a) return null;
        return (
          <section className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-surface py-5 pl-0 pr-6" style={{ boxShadow: `inset 3px 0 0 ${HL.amber}` }}>
            <div className="min-w-0 flex-1 basis-72 pl-6">
              <p className={`text-[12.5px] font-medium uppercase tracking-wider ${MUTED}`}>Company bulletin · {a.title}</p>
              <p className="mt-1.5 text-[16px] leading-6 text-fg">{a.text}</p>
              <p className={`mt-1.5 text-[13px] ${MUTED}`}>{a.from} · {ago(a.at)}{a.total > 0 && ` · ${a.acked} of ${a.total} acknowledged`}</p>
            </div>
            {a.needsAck ? <button type="button" onClick={() => run(() => post(`/api/messenger/messages/${a.msgId}/ack`), "Acknowledged")} className="btn-solid">Acknowledge</button>
              : <Link href={`/${slug}/messenger?c=${a.convId}`} className="btn-quiet">Open</Link>}
          </section>
        );
      }
      case "priorities":
        return <Card title="Priorities" action={more(`/${slug}/tasks`)}>{d.focus.length === 0 ? <Empty text="No open priorities. You are up to date." /> : <ul className="divide-y divide-line border-t border-line">{d.focus.map((t) => { const w = WHY[t.why] ?? WHY["Up next"]; return taskRow(t, <span className="flex shrink-0 items-center gap-2 text-[13px]" style={{ color: w.c }}><Dot c={w.c} />{w.label}</span>); })}</ul>}</Card>;
      case "approvals":
        if (!staff) return null;
        return <Card title={`Pending approval${d.reviewTotal ? ` · ${d.reviewTotal}` : ""}`} action={more(`/${slug}/tasks?filter=review`)}>{d.review.length === 0 ? <Empty text="No submissions waiting for you." /> : <ul className="divide-y divide-line border-t border-line">{d.review.map((t) => taskRow(t, <button type="button" onClick={(e) => { e.preventDefault(); run(() => taskApi.transition(t.id, "verify"), "Approved"); }} className="btn-solid h-9">Approve</button>))}</ul>}</Card>;
      case "exceptions": {
        const x = d.attention;
        if (!x.overdue.length && !x.stuck.length && !x.gaps.length) return null;
        const band = (c: string, t: string) => <p className="flex items-center gap-2 bg-inset/60 px-6 py-2 text-[13px] font-medium" style={{ color: c }}><Dot c={c} />{t}</p>;
        return (
          <Card title="Exceptions">
            <div className="divide-y divide-line border-t border-line">
              {x.overdue.length > 0 && <div>{band(HL.rose, `Overdue items · ${n.overdue}`)}<ul className="divide-y divide-line">{x.overdue.map((t) => taskRow(t, <span className="shrink-0 text-[13px]" style={{ color: HL.rose }}>{dueText(t.dueAt)}</span>))}</ul></div>}
              {x.stuck.length > 0 && <div>{band(HL.amber, "Aging approvals")}<ul className="divide-y divide-line">{x.stuck.map((t) => taskRow(t, <span className={`shrink-0 text-[13px] ${MUTED}`}>{t.hours >= 48 ? `${Math.floor(t.hours / 24)} days` : `${t.hours} h`} waiting</span>))}</ul></div>}
              {x.gaps.length > 0 && <div>{band(HL.gray, "Structure gaps")}<ul className="divide-y divide-line">{x.gaps.map((g) => <li key={g.kind + g.name}><Link href={`/${slug}${g.href}`} className="flex items-center gap-3 px-6 py-3.5 hover:bg-hover"><span className="flex-1 text-[14.5px] text-fg">{g.name}</span><span className={`text-[13px] ${MUTED}`}>{g.kind === "department" ? "No department head" : "No team lead"}</span></Link></li>)}</ul></div>}
            </div>
          </Card>
        );
      }
      case "throughput": {
        const p = d.pulse;
        if (!staff || !p) return null;
        const max = Math.max(1, ...p.created, ...p.completed);
        return (
          <Card title="Throughput">
            <div className="flex h-32 items-end gap-3 px-6 pt-2">
              {p.created.map((c, i) => <div key={i} title={`Week ${i + 1}: ${c} received, ${p.completed[i]} completed`} className="flex h-full flex-1 items-end justify-center gap-1"><span className="w-2.5 rounded-t bg-active" style={{ height: `${Math.max(4, (c / max) * 100)}%` }} /><span className="w-2.5 rounded-t" style={{ height: `${Math.max(4, (p.completed[i] / max) * 100)}%`, background: HL.blue }} /></div>)}
            </div>
            <p className={`flex items-center gap-5 px-6 pb-5 pt-4 text-[13px] ${MUTED}`}><span className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-sm bg-active" />Received</span><span className="flex items-center gap-2"><Dot c={HL.blue} />Completed</span><span className="ml-auto">Last 8 weeks</span></p>
          </Card>
        );
      }
      case "portfolio":
        return <Card title="Portfolio" action={more(`/${slug}/projects`)}>{d.projects.length === 0 ? <Empty text="No active projects." /> : <ul className="divide-y divide-line border-t border-line">{d.projects.map((p) => { const hh = HEALTH[p.health] ?? HEALTH.PLANNING; return (
          <li key={p.id}><Link href={`/${slug}/projects/${p.id}`} className="block px-6 py-3.5 hover:bg-hover"><span className="flex items-center gap-3"><span className="min-w-0 flex-1 truncate text-[14.5px] font-medium text-fg">{p.name}</span><span className="flex items-center gap-1.5 text-[13px]" style={{ color: hh.c }}><Dot c={hh.c} />{hh.label}</span></span>
            <span className="mt-2.5 flex items-center gap-3"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full" style={{ width: `${p.progress}%`, background: hh.c }} /></span><span className={`tabular w-10 text-right text-[13px] ${MUTED}`}>{p.progress}%</span></span>
            {p.reason && <span className="mt-1.5 block text-[12.5px]" style={{ color: HL.rose }}>{p.reason}</span>}</Link></li>); })}</ul>}</Card>;
      case "schedule":
        return <Card title="Schedule today" action={more(`/${slug}/meetings`)}>{d.meetings.length === 0 ? <Empty text="No meetings scheduled today." /> : <ul className="divide-y divide-line border-t border-line">{d.meetings.map((m) => <li key={m.id}><Link href={`/${slug}/meetings/${m.id}`} className="flex items-center gap-4 px-6 py-3.5 hover:bg-hover"><span className="tabular w-[72px] shrink-0 text-[14.5px] font-semibold text-fg" suppressHydrationWarning>{m.live ? <span style={{ color: HL.rose }}>Live</span> : new Date(m.startAt).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}</span><span className="min-w-0 flex-1 truncate text-[14.5px] text-fg">{m.title}</span><span className={`text-[13px] ${MUTED}`}>{m.durationMin} min</span></Link></li>)}</ul>}</Card>;
      case "stages":
        return <Card title="Work by stage">{total === 0 ? <Empty text="No work items yet." /> : <div className="px-6 pb-6 pt-1"><span className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">{Object.entries(d.statuses).map(([s, c]) => <span key={s} title={`${STAGE[s]?.label ?? s}: ${c}`} style={{ width: `${(c / total) * 100}%`, background: STAGE[s]?.c ?? "#8A8D91" }} />)}</span>
          <ul className="mt-5 space-y-2.5">{Object.entries(d.statuses).sort((a, b) => b[1] - a[1]).map(([s, c]) => <li key={s} className="flex items-center gap-3 text-[14px]"><Dot c={STAGE[s]?.c ?? "#8A8D91"} /><span className={`flex-1 ${MUTED}`}>{STAGE[s]?.label ?? s}</span><span className="tabular text-fg">{c}</span></li>)}</ul></div>}</Card>;
      case "capacity": {
        if (!staff || !d.workload.length) return null;
        const max = Math.max(1, ...d.workload.map((p) => p.open));
        return <Card title={d.meRole === "ADMIN" ? "Capacity by person" : "Team capacity"}><ul className="divide-y divide-line border-t border-line">{d.workload.map((p) => <li key={p.id} className="flex items-center gap-3.5 px-6 py-3"><Avatar name={p.name} size={30} /><span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-fg">{p.name}</span><span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full" style={{ width: `${(p.open / max) * 100}%`, background: p.overdue ? HL.rose : HL.blue }} /></span></span><span className={`text-right text-[13px] ${MUTED}`}>{p.open} active{p.overdue > 0 && <span className="block" style={{ color: HL.rose }}>{p.overdue} overdue</span>}</span></li>)}</ul></Card>;
      }
      case "deptcap":
        if (d.meRole !== "ADMIN" || !d.deptLoad.length) return null;
        return <Card title="Capacity by department" action={more(`/${slug}/departments`)}><ul className="divide-y divide-line border-t border-line">{d.deptLoad.map((x) => <li key={x.id} className="flex items-center gap-3 px-6 py-3.5"><span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-fg">{x.name}</span><span className={`text-[12.5px] ${MUTED}`}>{x.people} people</span></span><span className={`text-right text-[13px] ${MUTED}`}>{x.open} active{x.overdue > 0 && <span className="block" style={{ color: HL.rose }}>{x.overdue} overdue</span>}</span></li>)}</ul></Card>;
      case "licenses": {
        const p = d.plan;
        if (!p) return null;
        const near = p.used >= p.max - 1;
        return <Card title="Licenses" action={more(`/${slug}/settings?tab=billing`, "Manage")}><div className="px-6 pb-6 pt-2"><p className="flex items-baseline gap-2"><span className="tabular text-[28px] font-semibold text-fg">{p.used}</span><span className={`text-[14px] ${MUTED}`}>of {p.max} seats in use</span></p><Meter value={(p.used / Math.max(1, p.max)) * 100} c={near ? HL.amber : HL.blue} />{near && <p className="mt-3 text-[13px]" style={{ color: HL.amber }}>Seats are almost used up. Upgrade before inviting more people.</p>}</div></Card>;
      }
      case "setup": {
        const s = d.setup;
        if (!s || s.doneCount >= s.steps.length) return null; // the checklist disappears when finished
        return <Card title="Getting started"><div className="px-6 pb-2"><p className={`text-[13px] ${MUTED}`}>{s.doneCount} of {s.steps.length} completed</p><Meter value={(s.doneCount / s.steps.length) * 100} c={HL.blue} /></div><ul className="p-3 pt-2">{s.steps.map((x) => <li key={x.id}><Link href={`/${slug}${x.href}`} className="flex items-center gap-3.5 rounded-lg px-3 py-2.5 hover:bg-hover"><span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${x.done ? "border-transparent" : "border-line-strong"}`} style={x.done ? { background: HL.blue } : undefined}>{x.done && <Check size={12} strokeWidth={3} className="text-[#1F1F1F]" />}</span><span className={`text-[14.5px] ${x.done ? `${MUTED} line-through` : "text-fg"}`}>{x.label}</span></Link></li>)}</ul></Card>;
      }
      case "activity":
        return <Card title="Activity log">{d.activity.length === 0 ? <Empty text="No recent activity." /> : <ul className="divide-y divide-line border-t border-line">{d.activity.map((a, i) => <li key={i} className="px-6 py-3"><p className="text-[14px] leading-5 text-fg"><span className="font-medium">{a.who}</span> <span className={MUTED}>{a.text}</span>{a.task && <span className={`font-mono text-[12px] ${MUTED}`}> {a.task}</span>}</p><p className={`mt-0.5 text-[12.5px] ${MUTED}`} suppressHydrationWarning>{ago(a.at)}</p></li>)}</ul>}</Card>;
      default: return null;
    }
  };

  /* ---------------- editing ---------------- */
  const move = (id: string, dir: -1 | 1) => setOrder((o) => { const i = o.indexOf(id), j = i + dir; if (j < 0 || j >= o.length) return o; const c = [...o]; [c[i], c[j]] = [c[j], c[i]]; return c; });
  const drop = (target: string) => {
    if (!drag || drag === target) return;
    setOrder((o) => { const c = o.filter((x) => x !== drag); c.splice(c.indexOf(target), 0, drag); return c; });
    setDrag(null); setOver(null);
  };
  const title = (id: string) => WIDGETS.find((w) => w.id === id)?.title ?? id;
  const span = (id: string) => (WIDGETS.find((w) => w.id === id)?.span === "full" ? "md:col-span-12" : "md:col-span-6");

const visible = order.filter((i) => edit || !hidden.includes(i));
  return (
    <div className="page-width page-pad px-5 pb-24 pt-4 md:px-8">
      <header className="mb-10 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className={`text-[12.5px] font-medium uppercase tracking-wider ${MUTED}`}>{today}</p>
          <h1 className="mt-2 text-[26px] font-semibold tracking-tight text-fg">{hello}, {d.firstName}</h1>
          <p className={`mt-1.5 text-[15px] ${MUTED}`}>{summary}</p>
        </div>
        {edit && (
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-raised p-2">
            <p className={`px-3 text-[13.5px] ${MUTED}`}>Drag widgets to reorder</p>
            <button type="button" onClick={async () => { try { await lay.reset(); setToast("Home reset to the default layout"); } catch (e) { setToast(toFailure(e).message); } }} className="btn-quiet"><RotateCcw size={16} /> Reset</button>
            <button type="button" onClick={async () => { try { await lay.save(order, hidden); setToast("Layout saved"); exit(); } catch (e) { setToast(toFailure(e).message); } }} className="btn-solid">Done</button>
          </div>
        )}
      </header>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
        {visible.map((id) => {
          const node = body(id);
          const isHidden = hidden.includes(id);
          if (!node && !edit) return null;
          return (
            <div key={id} className={`relative ${span(id)} ${edit && drag === id ? "opacity-40" : ""}`}
              draggable={edit} onDragStart={(e) => { e.dataTransfer.setData("text/plain", id); setDrag(id); }} onDragEnd={() => { setDrag(null); setOver(null); }}
              onDragOver={(e) => { if (edit) { e.preventDefault(); setOver(id); } }} onDrop={(e) => { e.preventDefault(); drop(id); }}
              style={edit ? { outline: `1px dashed ${over === id && drag !== id ? HL.blue : "rgba(127,122,105,.55)"}`, outlineOffset: 6, borderRadius: 18 } : undefined}>
              {edit && (
                <div className="absolute right-3 top-3 z-10 flex items-center gap-0.5 rounded-lg bg-raised p-1 shadow-pop">
                  <span className={`flex h-8 w-8 cursor-grab items-center justify-center ${MUTED}`} aria-hidden="true"><GripVertical size={17} /></span>
                  <span className="px-1.5 text-[13px] text-fg">{title(id)}</span>
                  <button type="button" onClick={() => move(id, -1)} aria-label={`Move ${title(id)} up`} className="btn-quiet !h-8 !w-8 !px-0"><ArrowUp size={16} /></button>
                  <button type="button" onClick={() => move(id, 1)} aria-label={`Move ${title(id)} down`} className="btn-quiet !h-8 !w-8 !px-0"><ArrowDown size={16} /></button>
                  <button type="button" onClick={() => setHidden((x) => (isHidden ? x.filter((i) => i !== id) : [...x, id]))} className="btn-quiet !h-8 !px-2.5 text-[13px]">{isHidden ? <><Plus size={15} /> Show</> : <><EyeOff size={15} /> Hide</>}</button>
                </div>
              )}
              <div className={edit ? `pointer-events-none select-none ${isHidden ? "opacity-35" : ""}` : "h-full"}>
                {node ?? <div className="rounded-2xl border border-dashed border-line px-6 py-10 text-center"><p className={`text-[14px] ${MUTED}`}>{title(id)} has nothing to show right now.</p></div>}
              </div>
            </div>
          );
        })}
      </div>

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}