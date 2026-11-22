"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  Image as ImageIcon,
  Megaphone,
  Mic,
  Type,
  X,
} from "lucide-react";
import {
  ACTIVITY,
  ACTIVITY_FILTERS,
  ATTENTION,
  AUDIENCES,
  CURRENT,
  DEADLINES,
  DEPARTMENTS,
  PLAN,
  PROJECTS,
  QUEUE,
  RANGES,
  RANGE_DATA,
  SETUP,
  STATUS,
  TEAM,
  type ActivityItem,
  type ActivityKind,
  type ProofType,
  type QueueItem,
  type Range,
} from "./homeData";

const initial = (s: string) => (Array.from(s.trim())[0] ?? "?").toUpperCase();

const PROOF_ICON: Record<ProofType, typeof ImageIcon> = {
  IMAGE: ImageIcon,
  TEXT: Type,
  FILE: FileText,
  VOICE: Mic,
};

const linkMuted =
  "flex items-center gap-1 text-[12.5px] text-fg-muted transition-colors duration-100 hover:text-fg";

/* Small segmented switch used in several cards */
function Segmented<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-0.5 rounded-lg bg-inset p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-6 rounded-md px-2.5 text-[12px] transition-colors duration-100 ${
            value === o.id ? "bg-active text-fg" : "text-fg-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Section({
  title,
  action,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line bg-surface">
      <div className="flex h-11 items-center justify-between gap-3 px-4">
        <h2 className="text-[13.5px] font-medium text-fg">{title}</h2>
        {action}
      </div>
      <div className="border-t border-line">{children}</div>
    </section>
  );
}

function Avatar({ name, size = 28 }: { name: string; size?: number }) {
  return (
    <span
      style={{ width: size, height: size }}
      className="flex shrink-0 items-center justify-center rounded-full bg-active text-[11px] font-medium text-fg"
    >
      {initial(name)}
    </span>
  );
}

/* ---------- Setup checklist (collapsible) ---------- */
function SetupChecklist({ slug }: { slug: string }) {
  const [state, setState] = useState<"open" | "collapsed" | "hidden">("open");
  const done = SETUP.filter((s) => s.done).length;
  if (state === "hidden" || done === SETUP.length) return null;

  const pct = (done / SETUP.length) * 100;

  if (state === "collapsed") {
    return (
      <button
        type="button"
        onClick={() => setState("open")}
        className="flex w-full items-center gap-3 rounded-xl border border-line bg-surface px-4 py-2.5 text-left transition-colors duration-100 hover:bg-hover"
      >
        <span className="text-[13px] text-fg">Get your workspace ready</span>
        <span className="text-[12px] text-fg-muted">
          {done} of {SETUP.length}
        </span>
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-active">
          <span className="block h-full rounded-full bg-fg" style={{ width: `${pct}%` }} />
        </span>
        <ChevronDown size={15} strokeWidth={1.6} className="text-fg-muted" />
      </button>
    );
  }

  return (
    <section className="rounded-xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <h2 className="text-[14px] font-medium text-fg">Get your workspace ready</h2>
          <p className="text-[12.5px] text-fg-muted">
            {done} of {SETUP.length} done
          </p>
        </div>
        <button
          type="button"
          onClick={() => setState("collapsed")}
          className="h-7 rounded-lg px-2 text-[12.5px] text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
        >
          Minimize
        </button>
        <button
          type="button"
          onClick={() => setState("hidden")}
          aria-label="Hide checklist"
          className="flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
        >
          <X size={15} strokeWidth={1.6} />
        </button>
      </div>

      <div className="mt-3 h-1 overflow-hidden rounded-full bg-active">
        <div className="h-full rounded-full bg-fg" style={{ width: `${pct}%` }} />
      </div>

      <ul className="mt-3 grid gap-1 sm:grid-cols-2">
        {SETUP.map((s) => (
          <li key={s.id}>
            <Link
              href={`/${slug}${s.path}`}
              className="flex items-start gap-3 rounded-lg px-2 py-2 transition-colors duration-100 hover:bg-hover"
            >
              <span
                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                  s.done ? "border-fg bg-fg text-app" : "border-line-strong"
                }`}
              >
                {s.done && <Check size={10} strokeWidth={3} />}
              </span>
              <span className="min-w-0">
                <span className={`block text-[13.5px] ${s.done ? "text-fg-muted line-through" : "text-fg"}`}>
                  {s.label}
                </span>
                <span className="block text-[12px] text-fg-muted">{s.desc}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- Needs attention (hidden when empty) ---------- */
function AttentionStrip({ slug }: { slug: string }) {
  if (ATTENTION.length === 0) return null;

  return (
    <Section
      title="Needs attention"
      action={
        <span className="flex items-center gap-1.5 text-[12px] text-fg-muted">
          <AlertTriangle size={13} strokeWidth={1.6} /> {ATTENTION.length} items
        </span>
      }
    >
      <ul className="divide-y divide-line">
        {ATTENTION.map((a) => (
          <li key={a.id}>
            <Link
              href={`/${slug}${a.path}`}
              className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-100 hover:bg-hover"
            >
              <span
                className={`h-2 w-2 shrink-0 rounded-full ${a.level === "danger" ? "bg-danger" : "bg-warning"}`}
              />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] text-fg">{a.text}</span>
                <span className="block truncate text-[12px] text-fg-muted">{a.detail}</span>
              </span>
              <ArrowUpRight size={14} strokeWidth={1.6} className="shrink-0 text-fg-muted" />
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- Four clickable numbers ---------- */
function Stats({ slug, waiting, range }: { slug: string; waiting: number; range: Range }) {
  const r = RANGE_DATA[range];
  const items = [
    { label: "Open tasks", value: CURRENT.open, note: CURRENT.openNote, danger: false, path: "/tasks?filter=open" },
    { label: "Waiting for verification", value: waiting, note: "Proof submitted", danger: false, path: "/tasks?filter=review" },
    { label: "Overdue", value: CURRENT.overdue, note: "Needs attention", danger: true, path: "/tasks?filter=overdue" },
    {
      label: "Verified",
      value: r.verified,
      note: r.verifiedNote,
      danger: false,
      path: `/tasks?filter=verified&range=${range}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
      {items.map((s) => (
        <Link key={s.label} href={`/${slug}${s.path}`} className="group relative block bg-surface px-4 py-3.5">
          <span className="pointer-events-none absolute inset-0 bg-hover opacity-0 transition-opacity duration-100 group-hover:opacity-100" />
          <p className="relative text-[12.5px] text-fg-muted">{s.label}</p>
          <p
            className={`tabular relative mt-1 text-[26px] font-semibold leading-none ${
              s.danger && s.value > 0 ? "text-danger" : "text-fg"
            }`}
          >
            {s.value}
          </p>
          <p className="relative mt-1.5 text-[12px] text-fg-muted">{s.note}</p>
        </Link>
      ))}
    </div>
  );
}

/* ---------- Verification queue ---------- */
function Queue({
  slug,
  items,
  onDecide,
}: {
  slug: string;
  items: QueueItem[];
  onDecide: (id: string) => void;
}) {
  return (
    <Section
      title="Waiting for your verification"
      action={
        <Link href={`/${slug}/tasks?filter=review`} className={linkMuted}>
          View all <ArrowUpRight size={13} strokeWidth={1.6} />
        </Link>
      }
    >
      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 px-4 py-10 text-fg-muted">
          <Check size={24} strokeWidth={1.25} />
          <p className="text-[13px]">Nothing is waiting for you.</p>
        </div>
      ) : (
        <ul className="divide-y divide-line">
          {items.map((q) => {
            const Icon = PROOF_ICON[q.proof];
            return (
              <li key={q.id} className="flex items-center gap-3 px-4 py-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-active text-fg-secondary">
                  <Icon size={15} strokeWidth={1.6} />
                </span>
                <Link href={`/${slug}/tasks/${q.id}`} className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] font-medium text-fg">{q.task}</span>
                  <span className="block truncate text-[12px] text-fg-muted">
                    {q.person} · {q.project} · {q.submitted}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={() => onDecide(q.id)}
                  className="hidden h-8 rounded-lg px-2.5 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg sm:block"
                >
                  Request changes
                </button>
                <button
                  type="button"
                  onClick={() => onDecide(q.id)}
                  className="h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
                >
                  Verify
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Section>
  );
}

/* ---------- Verification health (changes with the range) ---------- */
function VerificationHealth({ range }: { range: Range }) {
  const r = RANGE_DATA[range];
  const metrics = [
    { label: "Average time to verify", value: r.avgVerify, hint: "From proof submitted to decision" },
    { label: "Passed first time", value: `${r.firstPass}%`, hint: "Proof accepted without changes" },
    { label: "Completed on time", value: `${r.onTime}%`, hint: "Finished before the due date" },
  ];

  return (
    <Section title="Verification health">
      <div className="grid divide-line sm:grid-cols-3 sm:divide-x">
        {metrics.map((m) => (
          <div key={m.label} className="border-b border-line px-4 py-3.5 last:border-b-0 sm:border-b-0">
            <p className="text-[12.5px] text-fg-muted">{m.label}</p>
            <p className="tabular mt-1 text-[22px] font-semibold leading-none text-fg">{m.value}</p>
            <p className="mt-1.5 text-[11.5px] text-fg-muted">{m.hint}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- Activity (with filter) ---------- */
function Activity({ items }: { items: ActivityItem[] }) {
  const [filter, setFilter] = useState<"all" | ActivityKind>("all");
  const visible = filter === "all" ? items : items.filter((a) => a.kind === filter);

  return (
    <Section
      title="Recent activity"
      action={<Segmented label="Activity filter" options={ACTIVITY_FILTERS} value={filter} onChange={setFilter} />}
    >
      {visible.length === 0 ? (
        <p className="px-4 py-8 text-center text-[13px] text-fg-muted">Nothing here yet.</p>
      ) : (
        <ul className="px-4 py-2">
          {visible.map((a, i) => (
            <li key={`${a.target}-${i}`} className="flex items-start gap-3 py-2">
              <Avatar name={a.who} size={24} />
              <p className="min-w-0 flex-1 text-[13px] leading-5 text-fg-secondary">
                <span className="font-medium text-fg">{a.who}</span> {a.what}{" "}
                <span className="text-fg">{a.target}</span>
              </p>
              <span className="shrink-0 text-[11.5px] text-fg-muted">{a.time}</span>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/* ---------- Announcement ---------- */
function Announcement({ onSent }: { onSent: (text: string, audience: string) => void }) {
  const [text, setText] = useState("");
  const [audience, setAudience] = useState("all");
  const [sent, setSent] = useState(false);

  const send = () => {
    const value = text.trim();
    if (!value) return;
    const label = AUDIENCES.find((a) => a.id === audience)?.label ?? "Everyone";
    onSent(value, label);
    setText("");
    setSent(true);
    setTimeout(() => setSent(false), 2000);
  };

  return (
    <Section
      title="Announcement"
      action={
        <span className="flex items-center gap-1.5 text-[12px] text-fg-muted">
          <Megaphone size={13} strokeWidth={1.6} /> Goes to the inbox
        </span>
      }
    >
      <div className="p-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="Write something for your team"
          className="w-full resize-none rounded-lg border border-line bg-inset px-3 py-2 text-[13.5px] text-fg outline-none placeholder:text-fg-disabled focus:border-line-strong"
        />
        <div className="mt-2.5 flex items-center gap-3">
          <Segmented label="Audience" options={AUDIENCES} value={audience} onChange={setAudience} />
          <span className="flex-1 text-right text-[11.5px] text-fg-muted">{text.length}/500</span>
          <button
            type="button"
            onClick={send}
            disabled={!text.trim()}
            className="h-8 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90 disabled:opacity-40"
          >
            {sent ? "Sent" : "Send"}
          </button>
        </div>
      </div>
    </Section>
  );
}

/* ---------- Work by status ---------- */
function StatusBreakdown({ slug, waiting }: { slug: string; waiting: number }) {
  const rows = STATUS.map((s) => (s.label === "Awaiting verification" ? { ...s, count: waiting } : s));
  const total = rows.reduce((n, r) => n + r.count, 0) || 1;

  return (
    <Section
      title="Work by status"
      action={
        <Link href={`/${slug}/tasks`} className={linkMuted}>
          Tasks
        </Link>
      }
    >
      <div className="p-4">
        <div className="flex h-2 gap-0.5 overflow-hidden rounded-full">
          {rows.map((r) => (
            <div key={r.label} className={r.bar} style={{ width: `${(r.count / total) * 100}%` }} />
          ))}
        </div>
        <ul className="mt-4 space-y-2">
          {rows.map((r) => (
            <li key={r.label} className="flex items-center gap-2.5 text-[13px]">
              <span className={`h-2 w-2 rounded-full ${r.dot}`} />
              <span className="flex-1 text-fg-secondary">{r.label}</span>
              <span className="tabular text-fg">{r.count}</span>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

/* ---------- Workload: people or departments ---------- */
function Workload({ slug }: { slug: string }) {
  const [by, setBy] = useState<"people" | "departments">("people");
  const max = Math.max(...TEAM.map((t) => t.open), ...DEPARTMENTS.map((d) => d.open), 1);

  return (
    <Section
      title="Workload"
      action={
        <Segmented
          label="Workload view"
          options={[
            { id: "people", label: "People" },
            { id: "departments", label: "Departments" },
          ]}
          value={by}
          onChange={setBy}
        />
      }
    >
      <ul className="divide-y divide-line">
        {by === "people"
          ? TEAM.map((t) => (
              <li key={t.name} className="flex items-center gap-3 px-4 py-2.5">
                <span className="relative">
                  <Avatar name={t.name} />
                  <span
                    className={`absolute -bottom-px -right-px h-2.5 w-2.5 rounded-full border-2 border-surface ${
                      t.online ? "bg-success" : "bg-line-strong"
                    }`}
                    aria-label={t.online ? "Online" : "Offline"}
                  />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] text-fg">{t.name}</span>
                  <span className="block text-[11.5px] text-fg-muted">
                    {t.open === 0 ? "Nothing assigned" : t.role}
                  </span>
                </span>
                <div className="hidden h-1 w-14 overflow-hidden rounded-full bg-active sm:block">
                  <div className="h-full rounded-full bg-fg-secondary" style={{ width: `${(t.open / max) * 100}%` }} />
                </div>
                <span className="tabular w-6 text-right text-[13px] text-fg">{t.open}</span>
              </li>
            ))
          : DEPARTMENTS.map((d) => (
              <li key={d.name} className="flex items-center gap-3 px-4 py-2.5">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13.5px] text-fg">{d.name}</span>
                  <span className="block text-[11.5px] text-fg-muted">
                    {d.people} {d.people === 1 ? "person" : "people"}
                  </span>
                </span>
                <div className="hidden h-1 w-14 overflow-hidden rounded-full bg-active sm:block">
                  <div className="h-full rounded-full bg-fg-secondary" style={{ width: `${(d.open / max) * 100}%` }} />
                </div>
                <span className="tabular w-6 text-right text-[13px] text-fg">{d.open}</span>
              </li>
            ))}
      </ul>
      <div className="border-t border-line px-4 py-2">
        <Link href={`/${slug}/team`} className={linkMuted}>
          Open team <ArrowUpRight size={13} strokeWidth={1.6} />
        </Link>
      </div>
    </Section>
  );
}

/* ---------- Upcoming deadlines ---------- */
function Deadlines({ slug }: { slug: string }) {
  return (
    <Section title="Upcoming deadlines">
      <ul className="divide-y divide-line">
        {DEADLINES.map((d) => (
          <li key={d.id}>
            <Link
              href={`/${slug}/tasks/${d.id}`}
              className="flex items-center gap-3 px-4 py-2.5 transition-colors duration-100 hover:bg-hover"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] text-fg">{d.task}</span>
                <span className="block text-[11.5px] text-fg-muted">{d.person}</span>
              </span>
              <span className={`shrink-0 text-[12px] ${d.urgent ? "text-danger" : "text-fg-muted"}`}>
                {d.when}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}

/* ---------- Projects ---------- */
function Projects({ slug }: { slug: string }) {
  return (
    <Section
      title="Projects"
      action={
        <Link href={`/${slug}/projects`} className={linkMuted}>
          All projects
        </Link>
      }
    >
      <ul className="divide-y divide-line">
        {PROJECTS.map((p) => {
          const pct = Math.round((p.done / p.total) * 100);
          return (
            <li key={p.name} className="px-4 py-3">
              <div className="flex items-center gap-2">
                <span className="flex-1 truncate text-[13.5px] text-fg">{p.name}</span>
                <span className="tabular text-[12px] text-fg-muted">
                  {p.done}/{p.total}
                </span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-active">
                <div className="h-full rounded-full bg-st-verified" style={{ width: `${pct}%` }} />
              </div>
              <p className="mt-1.5 text-[11.5px] text-fg-muted">{p.due}</p>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

/* ---------- Plan usage ---------- */
function PlanUsage({ slug }: { slug: string }) {
  const full = PLAN.seatsUsed >= PLAN.seatsMax;
  const bars = [
    { label: "People", used: PLAN.seatsUsed, max: PLAN.seatsMax },
    { label: "Managers", used: PLAN.managersUsed, max: PLAN.managersMax },
  ];

  return (
    <Section
      title={`${PLAN.name} plan`}
      action={
        <Link href={`/${slug}/settings?tab=billing`} className={linkMuted}>
          Upgrade <ArrowUpRight size={13} strokeWidth={1.6} />
        </Link>
      }
    >
      <div className="space-y-3 p-4">
        {bars.map((b) => (
          <div key={b.label}>
            <div className="flex items-center text-[12.5px]">
              <span className="flex-1 text-fg-secondary">{b.label}</span>
              <span className="tabular text-fg">
                {b.used} of {b.max}
              </span>
            </div>
            <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-active">
              <div
                className={`h-full rounded-full ${b.used >= b.max ? "bg-warning" : "bg-fg-secondary"}`}
                style={{ width: `${Math.min(100, (b.used / b.max) * 100)}%` }}
              />
            </div>
          </div>
        ))}
        {full && (
          <p className="text-[12px] leading-5 text-fg-muted">
            You have used all your seats. Upgrade to invite more people.
          </p>
        )}
      </div>
    </Section>
  );
}

/* ---------- Page ---------- */
export default function AdminHome({ slug, name }: { slug: string; name: string }) {
  const [queue, setQueue] = useState<QueueItem[]>(QUEUE);
  const [activity, setActivity] = useState<ActivityItem[]>(ACTIVITY);
  const [range, setRange] = useState<Range>("7d");
  const [greeting, setGreeting] = useState("Hello");

  // Computed in the browser so it uses the user's own local time
  useEffect(() => {
    const h = new Date().getHours();
    setGreeting(h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening");
  }, []);

  const decide = (id: string) => {
    const item = queue.find((q) => q.id === id);
    setQueue((q) => q.filter((x) => x.id !== id));
    if (item) {
      setActivity((a) => [
        { who: "You", what: "verified", target: item.task, time: "now", kind: "proof" },
        ...a,
      ]);
    }
  };

  const announce = (text: string, audience: string) =>
    setActivity((a) => [
      { who: "You", what: `announced to ${audience.toLowerCase()}:`, target: text, time: "now", kind: "other" },
      ...a,
    ]);

  const firstName = name.trim().split(/\s+/)[0] || name;
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date());

  return (
    <div className="page-width page-pad px-5 pb-16 pt-4 md:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">
            {greeting}, {firstName}
          </h1>
          <p className="mt-0.5 text-[13px] text-fg-muted" suppressHydrationWarning>
            {today}
          </p>
        </div>
        <Segmented label="Date range" options={RANGES} value={range} onChange={setRange} />
      </div>

      <div className="space-y-4">
        <SetupChecklist slug={slug} />
        <AttentionStrip slug={slug} />
        <Stats slug={slug} waiting={queue.length} range={range} />

        <div className="grid gap-4 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-4">
            <Queue slug={slug} items={queue} onDecide={decide} />
            <VerificationHealth range={range} />
            <Activity items={activity} />
            <Announcement onSent={announce} />
          </div>
          <div className="space-y-4">
            <StatusBreakdown slug={slug} waiting={queue.length} />
            <Workload slug={slug} />
            <Deadlines slug={slug} />
            <Projects slug={slug} />
            <PlanUsage slug={slug} />
          </div>
        </div>
      </div>
    </div>
  );
}