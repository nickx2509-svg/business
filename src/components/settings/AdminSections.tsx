"use client";

import { useState } from "react";
import { Check, Copy, Minus } from "lucide-react";
import { APP_DOMAIN } from "../../lib/appDomain";
import {
  Block, PageTitle, Pill, Row, SaveBar, Segmented, Select, Switch,
  btn, btnDanger, btnPrimary, input, useForm,
} from "./settingsUi";
import { TIMEZONES } from "./PersonalSections";
import type { Ctx, Notify } from "./settingsConfig";

type P = { ctx: Ctx; notify: Notify };

/* ================================================================
   VERIFICATION (admin and manager)
================================================================ */
export function VerificationSection({ ctx, notify }: P) {
  const isAdmin = ctx.role === "ADMIN";
  const f = useForm({
    remind: "8",
    sla: "24",
    digest: true,
    noteOnVerify: false,
    headerChip: true,
  });

  return (
    <div>
      <PageTitle title="Verification" desc="How proof reaches you, and how fast the team should respond." />

      <Block title="For you">
        <Row label="Remind me when proof has been waiting" desc="Measured from the moment the proof was submitted.">
          <Select label="Reminder" value={f.v.remind} onChange={(v) => f.set("remind", v)} options={[
            { value: "2", label: "2 hours" }, { value: "4", label: "4 hours" }, { value: "8", label: "8 hours" }, { value: "24", label: "1 day" },
          ]} />
        </Row>
        <Row label="Daily summary of the verification queue" desc="Sent every morning when something is waiting.">
          <Switch label="Daily summary" on={f.v.digest} onChange={(v) => f.set("digest", v)} />
        </Row>
        <Row label="Ask for a note when I verify" desc="A short comment stays on the task for the audit trail.">
          <Switch label="Note on verify" on={f.v.noteOnVerify} onChange={(v) => f.set("noteOnVerify", v)} />
        </Row>
        <Row label={'Show "To verify" in the header'} desc="The shortcut with the number of tasks waiting for you.">
          <Switch label="Header shortcut" on={f.v.headerChip} onChange={(v) => f.set("headerChip", v)} />
        </Row>
      </Block>

      <Block title="For the workspace">
        <Row label="Target turnaround" desc={isAdmin ? "The goal for time from proof submitted to a decision. It appears on the Home page." : "Set by your admin. It appears on the Home page."} locked={!isAdmin}>
          <Select label="Target turnaround" disabled={!isAdmin} value={f.v.sla} onChange={(v) => f.set("sla", v)} options={[
            { value: "4", label: "4 hours" }, { value: "8", label: "8 hours" }, { value: "24", label: "1 day" }, { value: "48", label: "2 days" },
          ]} />
        </Row>
        <Row label="Rules you cannot change" locked stack>
          <ul className="space-y-1.5 text-[14.5px] text-fg-secondary">
            <li>You cannot verify your own task.</li>
            <li>Requesting changes always needs a written reason.</li>
            <li>Tasks you assign to yourself skip verification.</li>
          </ul>
        </Row>
      </Block>

      <SaveBar dirty={f.dirty} onSave={() => { f.save(); notify("Verification settings saved"); }} onReset={f.reset} />
    </div>
  );
}

/* ================================================================
   WORKSPACE (admin)
================================================================ */
export function WorkspaceSection({ ctx, notify }: P) {
  const f = useForm({
    name: ctx.companyName,
    timezone: "Asia/Kolkata",
    weekStart: "mon",
    language: "en",
    workFrom: "09:00",
    workTo: "18:00",
  });
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const save = () => {
    const n = f.v.name.trim();
    if (n.length < 2 || n.length > 60) return setError("The company name must be 2 to 60 characters.");
    setError(null);
    f.save();
    notify("Workspace saved");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${APP_DOMAIN}/${ctx.slug}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div>
      <PageTitle title="Workspace" desc="How your company appears and how its week is organised." />

      <Block title="Identity">
        <Row label="Company name" desc="Shown at the top of the sidebar and in invites.">
          <input aria-label="Company name" value={f.v.name} onChange={(e) => { f.set("name", e.target.value); setError(null); }} maxLength={60} className={`${input} w-[280px]`} />
        </Row>
        <Row label="Workspace address" desc="Part of every link you share. It cannot be changed, so old links never break." locked>
          <button type="button" onClick={copy} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2 text-[14.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg">
            {APP_DOMAIN}/{ctx.slug} {copied ? <Check size={14} strokeWidth={2} /> : <Copy size={14} strokeWidth={1.7} />}
          </button>
        </Row>
        {error && <p role="alert" className="pt-3 text-[14px] text-danger">{error}</p>}
      </Block>

      <Block title="Time and language">
        <Row label="Time zone" desc="Used for due dates, reminders and reports."><Select label="Time zone" value={f.v.timezone} onChange={(v) => f.set("timezone", v)} options={TIMEZONES} /></Row>
        <Row label="Week starts on">
          <Segmented label="Week starts on" value={f.v.weekStart} onChange={(v) => f.set("weekStart", v)} options={[{ id: "mon", label: "Monday" }, { id: "sun", label: "Sunday" }]} />
        </Row>
        <Row label="Working hours" desc="Overdue reminders stay quiet outside these hours.">
          <div className="flex items-center gap-2">
            <input type="time" aria-label="Work starts" value={f.v.workFrom} onChange={(e) => f.set("workFrom", e.target.value)} className={`${input} w-[130px]`} />
            <span className="text-fg-muted">to</span>
            <input type="time" aria-label="Work ends" value={f.v.workTo} onChange={(e) => f.set("workTo", e.target.value)} className={`${input} w-[130px]`} />
          </div>
        </Row>
        <Row label="Default language for new people">
          <Select label="Default language" value={f.v.language} onChange={(v) => f.set("language", v)} options={[
            { value: "en", label: "English" }, { value: "hi", label: "Hindi" }, { value: "mr", label: "Marathi" },
          ]} />
        </Row>
      </Block>

      <SaveBar dirty={f.dirty} onSave={save} onReset={() => { f.reset(); setError(null); }} />
    </div>
  );
}

/* ================================================================
   PERMISSIONS (admin)
================================================================ */
export function PermissionsSection({ notify }: P) {
  const f = useForm({
    mgrInvite: true,
    mgrProjects: true,
    mgrTeams: true,
    broadcast: "managers",
    empSelfTasks: true,
    empGroups: true,
    empMessageAll: true,
    empAllProjects: false,
  });

  const matrix: { cap: string; admin: boolean; manager: boolean; employee: boolean }[] = [
    { cap: "See and work on assigned tasks", admin: true, manager: true, employee: true },
    { cap: "Create tasks for other people", admin: true, manager: true, employee: false },
    { cap: "Create tasks for themselves", admin: true, manager: true, employee: f.v.empSelfTasks },
    { cap: "Verify proof (never their own task)", admin: true, manager: true, employee: false },
    { cap: "Create projects", admin: true, manager: f.v.mgrProjects, employee: false },
    { cap: "Create teams", admin: true, manager: f.v.mgrTeams, employee: false },
    { cap: "Invite employees", admin: true, manager: f.v.mgrInvite, employee: false },
    { cap: "Invite managers and change roles", admin: true, manager: false, employee: false },
    { cap: "Send broadcasts", admin: true, manager: f.v.broadcast === "managers", employee: false },
    { cap: "Manage plan and billing", admin: true, manager: false, employee: false },
  ];

  return (
    <div>
      <PageTitle title="Permissions" desc="Decide what managers and employees may do. The table at the bottom shows the result." />

      <Block title="Managers">
        <Row label="Invite employees"><Switch label="Managers invite employees" on={f.v.mgrInvite} onChange={(v) => f.set("mgrInvite", v)} /></Row>
        <Row label="Create projects"><Switch label="Managers create projects" on={f.v.mgrProjects} onChange={(v) => f.set("mgrProjects", v)} /></Row>
        <Row label="Create teams"><Switch label="Managers create teams" on={f.v.mgrTeams} onChange={(v) => f.set("mgrTeams", v)} /></Row>
        <Row label="Verify proof" locked desc="Core to ARGUS, so it cannot be turned off."><Switch label="Managers verify" on disabled onChange={() => {}} /></Row>
      </Block>

      <Block title="Employees">
        <Row label="Create tasks for themselves" desc="Self-assigned tasks skip verification."><Switch label="Employees create own tasks" on={f.v.empSelfTasks} onChange={(v) => f.set("empSelfTasks", v)} /></Row>
        <Row label="Start group chats"><Switch label="Employees start groups" on={f.v.empGroups} onChange={(v) => f.set("empGroups", v)} /></Row>
        <Row label="Message anyone in the company" desc="When off, they can message only people in their own teams."><Switch label="Employees message anyone" on={f.v.empMessageAll} onChange={(v) => f.set("empMessageAll", v)} /></Row>
        <Row label="See projects marked for everyone" desc="Private projects stay hidden unless they are members."><Switch label="Employees see company projects" on={f.v.empAllProjects} onChange={(v) => f.set("empAllProjects", v)} /></Row>
      </Block>

      <Block title="Broadcasts">
        <Row label="Who can send broadcasts">
          <Segmented label="Broadcast senders" value={f.v.broadcast} onChange={(v) => f.set("broadcast", v)} options={[{ id: "admins", label: "Admins only" }, { id: "managers", label: "Admins and managers" }]} />
        </Row>
      </Block>

      <Block title="Result">
        <div className="mt-3 overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[520px] border-collapse text-[14.5px]">
            <thead>
              <tr className="bg-inset/50 text-left text-[13.5px] text-fg-muted">
                <th className="px-4 py-2.5 font-normal">Can they…</th>
                <th className="w-24 px-3 py-2.5 text-center font-normal">Admin</th>
                <th className="w-24 px-3 py-2.5 text-center font-normal">Manager</th>
                <th className="w-24 px-3 py-2.5 text-center font-normal">Employee</th>
              </tr>
            </thead>
            <tbody>
              {matrix.map((m) => (
                <tr key={m.cap} className="border-t border-line">
                  <td className="px-4 py-2.5 text-fg">{m.cap}</td>
                  {[m.admin, m.manager, m.employee].map((on, i) => (
                    <td key={i} className="px-3 py-2.5 text-center">
                      {on ? <Check size={16} strokeWidth={2.2} className="mx-auto text-fg" aria-label="Yes" /> : <Minus size={16} strokeWidth={1.8} className="mx-auto text-fg-disabled" aria-label="No" />}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[13px] text-fg-muted">Admins cannot read private direct messages. That is not a setting.</p>
      </Block>

      <SaveBar dirty={f.dirty} onSave={() => { f.save(); notify("Permissions saved"); }} onReset={f.reset} />
    </div>
  );
}

/* ================================================================
   TASK RULES (admin)
================================================================ */
const PROOF_TYPES = [
  { id: "photo", label: "Photos" },
  { id: "pdf", label: "PDF documents" },
  { id: "office", label: "Word and Excel files" },
  { id: "audio", label: "Audio recordings" },
  { id: "text", label: "Written notes" },
];

export function RulesSection({ notify }: P) {
  const f = useForm({
    defaultProof: "optional",
    types: ["photo", "pdf", "office", "audio", "text"],
    maxMb: "10",
    autoClose: "never",
    priority: "MEDIUM",
    prefix: "ARG",
  });
  const [error, setError] = useState<string | null>(null);

  const toggleType = (id: string) => {
    const has = f.v.types.includes(id);
    if (has && f.v.types.length === 1) return setError("Keep at least one proof type.");
    setError(null);
    f.set("types", has ? f.v.types.filter((t) => t !== id) : [...f.v.types, id]);
  };

  const save = () => {
    if (!/^[A-Z]{2,5}$/.test(f.v.prefix)) return setError("The task key must be 2 to 5 capital letters.");
    setError(null);
    f.save();
    notify("Task rules saved");
  };

  return (
    <div>
      <PageTitle title="Task rules" desc="How tasks and proof work for everyone in the workspace." />

      <Block title="Proof">
        <Row label="New tasks need proof by default" desc="The person creating a task can still change it.">
          <Select label="Default proof" value={f.v.defaultProof} onChange={(v) => f.set("defaultProof", v)} options={[
            { value: "none", label: "Never" }, { value: "optional", label: "Off, choose per task" }, { value: "always", label: "Always" },
          ]} />
        </Row>
        <Row label="Allowed proof types" stack>
          <div className="flex flex-wrap gap-2">
            {PROOF_TYPES.map((t) => {
              const on = f.v.types.includes(t.id);
              return (
                <button key={t.id} type="button" aria-pressed={on} onClick={() => toggleType(t.id)}
                  className={`flex h-10 items-center gap-2 rounded-lg border px-3.5 text-[14.5px] transition-colors duration-100 ${on ? "border-fg bg-active text-fg" : "border-line text-fg-muted hover:text-fg"}`}>
                  {on && <Check size={14} strokeWidth={2.4} />} {t.label}
                </button>
              );
            })}
          </div>
        </Row>
        <Row label="Largest file" desc="Files above this size are refused. The upper limit is 10 MB.">
          <Select label="Largest file" value={f.v.maxMb} onChange={(v) => f.set("maxMb", v)} options={[
            { value: "2", label: "2 MB" }, { value: "5", label: "5 MB" }, { value: "10", label: "10 MB" },
          ]} />
        </Row>
      </Block>

      <Block title="Workflow">
        <Row label="Close verified tasks automatically" desc="Moves Verified tasks to Closed after a while.">
          <Select label="Auto close" value={f.v.autoClose} onChange={(v) => f.set("autoClose", v)} options={[
            { value: "never", label: "Never" }, { value: "1", label: "After 1 day" }, { value: "3", label: "After 3 days" }, { value: "7", label: "After 7 days" },
          ]} />
        </Row>
        <Row label="Default priority for new tasks">
          <Select label="Default priority" value={f.v.priority} onChange={(v) => f.set("priority", v)} options={[
            { value: "LOW", label: "Low" }, { value: "MEDIUM", label: "Medium" }, { value: "HIGH", label: "High" },
          ]} />
        </Row>
        <Row label="Task key prefix" desc="The letters in front of each task number, for example ARG-482.">
          <input aria-label="Task key prefix" value={f.v.prefix} onChange={(e) => { f.set("prefix", e.target.value.toUpperCase().replace(/[^A-Z]/g, "").slice(0, 5)); setError(null); }} className={`${input} w-[120px] font-mono`} />
        </Row>
        <Row label="Requesting changes needs a written reason" locked><Switch label="Reason required" on disabled onChange={() => {}} /></Row>
        <Row label="Tasks assigned to yourself skip verification" locked><Switch label="Self-assigned skip verification" on disabled onChange={() => {}} /></Row>
        <Row label="Nobody verifies their own task" locked><Switch label="No self-verification" on disabled onChange={() => {}} /></Row>
        {error && <p role="alert" className="pt-3 text-[14px] text-danger">{error}</p>}
      </Block>

      <SaveBar dirty={f.dirty} onSave={save} onReset={() => { f.reset(); setError(null); }} />
    </div>
  );
}

/* ================================================================
   PLAN AND BILLING (admin)
================================================================ */
const PLAN_NAME: Record<string, string> = { FREE: "Free", PRO: "Pro", ENTERPRISE: "Enterprise" };

export function BillingSection({ ctx, notify }: P) {
  const plan = PLAN_NAME[ctx.plan] ?? "Free";
  const [email, setEmail] = useState(ctx.email);
  const pct = Math.min(100, (ctx.memberCount / Math.max(1, ctx.maxUsers)) * 100);
  const near = ctx.memberCount >= ctx.maxUsers - 1;

  const plans = [
    { id: "FREE", name: "Free", lines: [`Up to ${ctx.plan === "FREE" ? ctx.maxUsers : 3} people`, "1 manager", "Tasks, proof and verification", "Messenger and meetings"] },
    { id: "PRO", name: "Pro", lines: ["More people and managers", "Reports and exports", "Longer audit history"] },
    { id: "ENTERPRISE", name: "Enterprise", lines: ["Custom limits", "Single sign-on", "Dedicated support"] },
  ];

  return (
    <div>
      <PageTitle title="Plan & billing" desc="Your current plan, how many seats you use, and your invoices." />

      <Block title="Current plan">
        <div className="mt-3 rounded-xl border border-line p-5">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-[20px] font-semibold text-fg">{plan}</p>
            <Pill>Trial</Pill>
            <span className="flex-1" />
            <button type="button" onClick={() => notify("Upgrade request sent (demo)")} className={btnPrimary}>Request upgrade</button>
          </div>
          <div className="mt-5 space-y-4">
            <div>
              <div className="flex items-center text-[14.5px]">
                <span className="flex-1 text-fg-secondary">People</span>
                <span className="tabular text-fg">{ctx.memberCount} of {ctx.maxUsers}</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-active">
                <div className={`h-full rounded-full ${near ? "bg-warning" : "bg-fg-secondary"}`} style={{ width: `${pct}%` }} />
              </div>
            </div>
            <p className="text-[14px] text-fg-muted">Manager seats: {ctx.maxManagers} allowed.</p>
          </div>
        </div>
        <p className="mt-2 text-[13px] text-fg-muted">Pending invites also use a seat until they are accepted or cancelled.</p>
      </Block>

      <Block title="Plans" desc="Limits and prices for Pro and Enterprise are not set yet. Request an upgrade and we will contact you.">
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {plans.map((p) => {
            const here = p.id === ctx.plan;
            return (
              <div key={p.id} className={`rounded-xl border p-4 ${here ? "border-fg" : "border-line"}`}>
                <p className="flex items-center gap-2 text-[16px] font-semibold text-fg">{p.name} {here && <Pill>Current</Pill>}</p>
                <ul className="mt-3 space-y-2 text-[14px] text-fg-secondary">
                  {p.lines.map((l) => (
                    <li key={l} className="flex gap-2"><Check size={15} strokeWidth={2.2} className="mt-0.5 shrink-0 text-fg-muted" /> {l}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </Block>

      <Block title="Billing details">
        <Row label="Billing email" desc="Invoices and plan notices are sent here.">
          <input aria-label="Billing email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={`${input} w-[280px]`} />
        </Row>
        <Row label="Invoices" stack>
          <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[14.5px] text-fg-muted">No invoices yet. You are on a trial.</p>
        </Row>
      </Block>
    </div>
  );
}

/* ================================================================
   AUDIT AND DATA (admin)
================================================================ */
const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

export function DataSection({ ctx, notify }: P) {
  const [retention, setRetention] = useState("365");
  const [owner, setOwner] = useState("");
  const [typed, setTyped] = useState("");
  const [filter, setFilter] = useState("all");

  const log = [
    { id: "1", when: "Today, 10:42", who: "You", action: "Verified a task", kind: "work", target: "Monthly safety check" },
    { id: "2", when: "Today, 09:15", who: "Rahul Verma", action: "Submitted proof", kind: "work", target: "Generator room inspection" },
    { id: "3", when: "Yesterday", who: "You", action: "Sent invites", kind: "people", target: "2 people" },
    { id: "4", when: "Yesterday", who: "You", action: "Exported a report", kind: "data", target: "Tasks, CSV" },
    { id: "5", when: "Mon", who: "You", action: "Changed a role", kind: "people", target: "Kavya Rao to Manager" },
    { id: "6", when: "Mon", who: "Kavya Rao", action: "Created a project", kind: "work", target: "Vendor renewals" },
    { id: "7", when: "Sat", who: "You", action: "Changed workspace settings", kind: "settings", target: "Time zone" },
  ];
  const shown = log.filter((l) => filter === "all" || l.kind === filter);

  const exportLog = () => {
    const head = ["When", "Who", "Action", "Target"];
    const body = shown.map((l) => [l.when, l.who, l.action, l.target].map(csvCell).join(","));
    const blob = new Blob([[head.map(csvCell).join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "audit-log.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <PageTitle title="Audit & data" desc="A record of important actions, and control over your company data." />

      <Block title="Audit log" desc="Every verification, role change, invite and export is recorded.">
        <div className="mb-3 mt-3 flex flex-wrap items-center gap-3">
          <Segmented label="Filter" value={filter} onChange={setFilter} options={[
            { id: "all", label: "All" }, { id: "work", label: "Work" }, { id: "people", label: "People" }, { id: "data", label: "Data" }, { id: "settings", label: "Settings" },
          ]} />
          <span className="flex-1" />
          <button type="button" onClick={exportLog} className={btn}>Export CSV</button>
        </div>
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {shown.map((l) => (
            <li key={l.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[15px] text-fg"><span className="font-medium">{l.who}</span> · {l.action}</span>
                <span className="block text-[13.5px] text-fg-muted">{l.target}</span>
              </span>
              <span className="text-[13.5px] text-fg-muted">{l.when}</span>
            </li>
          ))}
          {shown.length === 0 && <li className="px-4 py-8 text-center text-[14.5px] text-fg-muted">Nothing recorded for this filter.</li>}
        </ul>
      </Block>

      <Block title="Your data">
        <Row label="Keep the audit log for" desc="Older entries are removed automatically.">
          <Select label="Retention" value={retention} onChange={(v) => { setRetention(v); notify("Retention updated"); }} options={[
            { value: "90", label: "90 days" }, { value: "365", label: "1 year" }, { value: "1095", label: "3 years" },
          ]} />
        </Row>
        <Row label="Export all workspace data" desc="Tasks, people, teams, projects and messages as files.">
          <button type="button" onClick={() => notify("Export requested (demo)")} className={btn}>Request export</button>
        </Row>
      </Block>

      <Block title="Danger zone">
        <div className="mt-3 divide-y divide-danger/20 rounded-xl border border-danger/30">
          <div className="flex flex-wrap items-center gap-4 px-4 py-4">
            <div className="min-w-0 flex-1">
              <p className="text-[15.5px] text-fg">Transfer ownership</p>
              <p className="text-[13.5px] text-fg-muted">The new owner must already be an admin. You become a regular admin.</p>
            </div>
            <Select label="New owner" value={owner} onChange={setOwner} options={[{ value: "", label: "Choose an admin" }, { value: "p6", label: "Kavya Rao" }]} />
            <button type="button" disabled={!owner} onClick={() => notify("Transfer is disabled in this demo")} className={btnDanger}>Transfer</button>
          </div>
          <div className="space-y-3 px-4 py-4">
            <div>
              <p className="text-[15.5px] text-fg">Delete this workspace</p>
              <p className="text-[13.5px] leading-5 text-fg-muted">Everyone loses access and all data is removed after 30 days. Type <span className="font-mono text-fg">{ctx.slug}</span> to confirm.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <input aria-label="Type the workspace address to confirm" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={ctx.slug} className={`${input} w-[260px]`} />
              <button type="button" disabled={typed !== ctx.slug} onClick={() => notify("Deletion is disabled in this demo")} className={btnDanger}>Delete workspace</button>
            </div>
          </div>
        </div>
      </Block>
    </div>
  );
}