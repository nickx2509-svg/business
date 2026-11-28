"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus, Search } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import Dropdown from "../ui/Dropdown";
import TeamForm from "./TeamForm";
import { HL } from "../tasks/taskMarks";
import { teamApi, useTeams, type TeamRow } from "../../hook/teams/useTeams";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";
const initials = (n: string) => n.trim().split(/\s+/).slice(0, 2).map((w) => Array.from(w)[0] ?? "").join("").toUpperCase();

/* Overlapping initials, no icons */
function Faces({ names, total }: { names: string[]; total: number }) {
  return (
    <span className="flex items-center">
      {names.slice(0, 4).map((n, i) => (
        <span key={i} title={n} style={{ marginLeft: i ? -8 : 0, zIndex: 10 - i }} className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--tab-bg)] text-[11.5px] font-semibold text-fg ring-2 ring-[var(--app,#1c1c1c)]">{initials(n)}</span>
      ))}
      {total > 4 && <span className={`ml-2 text-[13px] ${MUTED}`}>+{total - 4}</span>}
    </span>
  );
}

/* A thin line showing how many of the team are online right now */
function Presence({ online, total }: { online: number; total: number }) {
  const pct = total ? (online / total) * 100 : 0;
  return (
    <span className="block w-24" title={`${online} of ${total} active now`}>
      <span className="block h-[3px] overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, background: HL.blue }} /></span>
    </span>
  );
}

export default function TeamView({ slug }: { slug: string }) {
  const router = useRouter();
  const list = useTeams();
  const [view, setView] = useState<"roster" | "structure">("roster");
  const [text, setText] = useState("");
  const [dept, setDept] = useState("");
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const d = list.data;
  const shown = useMemo(() => {
    const n = text.trim().toLowerCase();
    return (d?.teams ?? []).filter((t) => (!dept || (dept === "none" ? !t.departmentId : t.departmentId === dept)) && (!n || `${t.name} ${t.description} ${t.leadName ?? ""}`.toLowerCase().includes(n)));
  }, [d, text, dept]);

  if (list.loading) return <div className="page-width px-5 pt-2 md:px-8" aria-busy="true"><div className="mb-10 h-12 w-40 animate-pulse rounded bg-active" />{Array.from({ length: 6 }).map((_, i) => <div key={i} className="mb-5 h-12 animate-pulse rounded bg-active/60" />)}</div>;
  if (list.error || !d) return <div className="page-width px-5 pt-6 md:px-8"><div className="py-16 text-center"><p className="text-[16px] text-fg">Could not load teams</p><p className={`mt-1 text-[14px] ${MUTED}`}>{list.error}</p><button type="button" onClick={list.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const groups = [...d.allDepartments, { id: "", name: "No department" }]
    .map((g) => ({ ...g, items: shown.filter((t) => (t.departmentId ?? "") === g.id) })).filter((g) => g.items.length);
  const open = (t: TeamRow) => router.push(`/${slug}/team/${t.id}`);
  const lonely = d.teams.filter((t) => !t.leadId).length;

  return (
    <div className="page-width page-pad px-5 pb-24 pt-3 md:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-fg">Teams</h1>
          <p className={`mt-1.5 text-[14.5px] ${MUTED}`}>{d.teams.length} {d.teams.length === 1 ? "team" : "teams"}{lonely > 0 && <> · <span style={{ color: HL.amber }}>{lonely} without a lead</span></>}</p>
        </div>
        {d.canCreate && <button type="button" onClick={() => setCreating(true)} className="btn-solid btn-rect"><Plus size={18} /> New team</button>}
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <SlidingTabs label="View" value={view} onChange={setView} items={[{ id: "roster", label: "Roster" }, { id: "structure", label: "Structure" }]} />
        <div className="relative w-full sm:ml-2 sm:w-72">
          <Search size={17} className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${MUTED}`} />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search teams" aria-label="Search teams" className="h-10 w-full rounded-lg bg-[var(--tab-bg)] pl-10 pr-3 text-[14px] text-fg outline-none" />
        </div>
        {d.allDepartments.length > 0 && <Dropdown label="Department" value={dept} onChange={setDept} options={[{ v: "", l: "All departments" }, ...d.allDepartments.map((x) => ({ v: x.id, l: x.name })), { v: "none", l: "No department" }]} />}
      </div>

      {shown.length === 0 ? (
        <div className="py-24 text-center"><p className="text-[16px] text-fg">{d.teams.length === 0 ? "No teams yet" : "No teams match"}</p><p className={`mt-1 text-[14px] ${MUTED}`}>{d.teams.length === 0 ? "Teams bring people together around the same work." : "Try a different search or department."}</p></div>
      ) : view === "roster" ? (
        <div className="space-y-12">
          {groups.map((g) => (
            <section key={g.id || "none"} aria-label={g.name}>
              <h2 className={`mb-1 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>{g.name} <span className="ml-1.5 normal-case tracking-normal">{g.items.length}</span></h2>
              <ul>
                {g.items.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => open(t)} className="group relative grid w-full grid-cols-1 items-center gap-x-8 gap-y-3 py-5 text-left md:grid-cols-[minmax(0,1fr)_auto_auto]">
                      <span aria-hidden="true" className="absolute -inset-x-4 inset-y-0 -z-10 rounded-xl bg-transparent transition-colors duration-150 group-hover:bg-hover" />
                      <span className="min-w-0">
                        <span className="flex items-baseline gap-3"><span className="truncate text-[19px] font-semibold tracking-tight text-fg">{t.name}</span><ArrowRight size={16} className="shrink-0 -translate-x-1 text-[#7F7A69] opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100" /></span>
                        <span className={`mt-1 block truncate text-[14px] ${MUTED}`}>{t.leadName ? <>Led by <span className="text-fg">{t.leadName}</span></> : <span style={{ color: HL.amber }}>No lead assigned</span>}{t.description && <> · {t.description}</>}</span>
                      </span>
                      <Faces names={t.memberNames} total={t.memberCount} />
                      <span className="flex items-center gap-4 md:w-[170px] md:justify-end"><span className={`tabular text-[13.5px] ${MUTED}`}>{t.memberCount} {t.memberCount === 1 ? "person" : "people"}</span><Presence online={t.online} total={t.memberCount} /></span>
                    </button>
                    <hr className="border-line" />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-12">
          {groups.map((g) => (
            <section key={g.id || "none"} aria-label={g.name} className="grid gap-x-8 md:grid-cols-[200px_1fr]">
              <div><p className="text-[16px] font-semibold text-fg">{g.name}</p><p className={`mt-0.5 text-[13.5px] ${MUTED}`}>{g.items.reduce((n, t) => n + t.memberCount, 0)} people</p></div>
              <ul className="relative ml-2 border-l border-line-strong pl-7">
                {g.items.map((t) => (
                  <li key={t.id} className="relative py-2.5">
                    <span aria-hidden="true" className="absolute -left-7 top-1/2 h-px w-6 bg-[var(--line-strong,#404040)]" />
                    <button type="button" onClick={() => open(t)} className="group flex w-full items-center gap-4 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-hover">
                      <span className="min-w-0 flex-1"><span className="block truncate text-[16px] font-medium text-fg">{t.name}</span><span className={`block truncate text-[13px] ${MUTED}`}>{t.leadName ?? "No lead"}</span></span>
                      <Faces names={t.memberNames} total={t.memberCount} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {creating && (
        <TeamForm mode="create" departments={d.createDepartments} leads={d.leads} canPickDepartment={d.createDepartments.length > 0} canPickLead={d.meRole === "ADMIN"} onClose={() => setCreating(false)}
          onSave={async (v) => {
            try { const r = await teamApi.create({ name: v.name, description: v.description, departmentId: v.departmentId || null, leadId: v.leadId || null }); router.push(`/${slug}/team/${r.id}`); return null; }
            catch (e) { return toFailure(e).message; }
          }} />
      )}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}