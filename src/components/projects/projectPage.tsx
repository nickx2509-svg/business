"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Pin, Plus, Search } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import Dropdown from "../ui/Dropdown";
import { HEALTH, HealthMark, shortDate } from "./projectUi";
import { HL } from "../tasks/taskMarks";
import { projectApi, useProjectList, type ProjectRow } from "../../hook/projects/useProjects";
import { toFailure } from "../../lib/api/api-client";
import ProjectForm from "./projectForm";

const DAY = 864e5;
const COLS = "grid-cols-[minmax(260px,1fr)_140px_210px_100px_90px_44px]";
const HEALTH_OPTS = [{ v: "", l: "Any health" }, { v: "AT_RISK", l: "At risk" }, { v: "ON_TRACK", l: "On track" }, { v: "PLANNING", l: "Planned" }, { v: "PAUSED", l: "On hold" }, { v: "DONE", l: "Completed" }];

function Timeline({ rows, slug, months }: { rows: ProjectRow[]; slug: string; months: number }) {
  const router = useRouter();
  const now = Date.now();
  const span = months * 30 * DAY;
  const start = now - span * 0.25;
  const pos = (ms: number) => ((ms - start) / span) * 100;

  const ticks: { x: number; label: string }[] = [];
  const t = new Date(start); t.setDate(1); t.setHours(0, 0, 0, 0);
  while (t.getTime() < start) t.setMonth(t.getMonth() + 1);
  for (; t.getTime() < start + span; t.setMonth(t.getMonth() + 1)) {
    ticks.push({ x: pos(t.getTime()), label: new Intl.DateTimeFormat(undefined, t.getMonth() === 0 ? { month: "short", year: "numeric" } : { month: "short" }).format(t) });
  }

  return (
    <div className="overflow-x-auto">
      <div className="relative min-w-[820px]">
        <div className="flex border-b border-line">
          <div className="w-[240px] shrink-0 px-4 py-3 text-[12.5px] font-medium text-[#7F7A69]">Project</div>
          <div className="relative h-10 flex-1">{ticks.map((k, i) => <span key={i} style={{ left: `${k.x}%` }} className="absolute top-3 whitespace-nowrap border-l border-line pl-2 text-[12.5px] text-[#7F7A69]">{k.label}</span>)}</div>
        </div>

        <div className="pointer-events-none absolute bottom-0 left-[240px] right-0 top-0 z-10">
          {pos(now) >= 0 && pos(now) <= 100 && <><span style={{ left: `${pos(now)}%` }} className="absolute bottom-0 top-0 w-px transition-[left] duration-500" ><i className="block h-full w-px" style={{ background: HL.blue }} /></span>
            <span style={{ left: `${pos(now)}%`, background: HL.blue }} className="absolute top-0 -translate-x-1/2 rounded-b px-1.5 py-0.5 text-[11px] font-semibold text-[#1F1F1F] transition-[left] duration-500">Today</span></>}
        </div>

        {rows.map((p) => {
          const s = new Date(p.startAt).getTime(), e = new Date(p.dueAt).getTime();
          const l = Math.max(0, pos(s)), r = Math.min(100, pos(e));
          const shown = r > 0 && l < 100;
          const c = HEALTH[p.health].c;
          return (
            <div key={p.id} onClick={() => router.push(`/${slug}/projects/${p.id}`)} className="flex cursor-pointer items-center border-b border-line transition-colors hover:bg-hover">
              <div className="w-[240px] shrink-0 px-4 py-3.5">
                <p className="flex items-center gap-2 truncate text-[14.5px] font-medium text-fg">{p.pinned && <Pin size={13} fill={HL.blue} style={{ color: HL.blue }} />}{p.name}</p>
                <p className="mt-0.5 text-[12.5px] text-[#7F7A69]">{p.progress}% done · {shortDate(p.startAt)} to {shortDate(p.dueAt)}</p>
              </div>
              <div className="relative h-[52px] flex-1">
                {shown ? (
                  <span title={`${p.name}: ${p.progress}% done`} className="absolute top-1/2 h-2.5 -translate-y-1/2 overflow-hidden rounded-full transition-[left,width] duration-500 ease-out" style={{ left: `${l}%`, width: `${Math.max(0.6, r - l)}%`, background: "rgba(127,122,105,.28)" }}>
                    <span className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${p.progress}%`, background: c }} />
                  </span>
                ) : <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[12.5px] text-[#5A5D61]">{e < start ? "Finished before this range" : "Starts after this range"}</span>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function ProjectsPage({ slug }: { slug: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const list = useProjectList();
  const [view, setView] = useState<"portfolio" | "timeline">("portfolio");
  const [text, setText] = useState("");
  const [health, setHealth] = useState("");
  const [months, setMonths] = useState(6);
  const [creating, setCreating] = useState(params.get("new") === "1");
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const d = list.data;
  const rows = useMemo(() => {
    const n = text.trim().toLowerCase();
    return (d?.projects ?? [])
      .filter((p) => (!health || p.health === health) && (!n || `${p.name} ${p.ownerName}`.toLowerCase().includes(n)))
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || +new Date(a.dueAt) - +new Date(b.dueAt));
  }, [d, text, health]);

  const pin = async (p: ProjectRow) => {
    try { await projectApi.pin(p.id, !p.pinned); list.reload(); } catch (e) { setToast(toFailure(e).message); }
  };

  if (list.loading) return <div className="page-width px-5 pt-2 md:px-8" aria-busy="true"><div className="mb-8 h-12 w-48 animate-pulse rounded bg-active" />{Array.from({ length: 6 }).map((_, i) => <div key={i} className="mb-px h-14 animate-pulse bg-active/60" />)}</div>;
  if (!d) return <div className="page-width px-5 pt-6 md:px-8"><div className="rounded-xl border border-line px-4 py-16 text-center"><p className="text-[16px] text-fg">Could not load projects</p><p className="mt-1 text-[14px] text-[#7F7A69]">{list.error}</p><button type="button" onClick={list.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const all = d.projects;
  const running = all.filter((p) => p.status === "ACTIVE" || p.status === "PLANNING").length;
  const risk = all.filter((p) => p.health === "AT_RISK").length;
  const done = all.filter((p) => p.status === "COMPLETED").length;

  return (
    <div className="page-width page-pad px-5 pb-20 pt-3 md:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-fg">Projects</h1>
          <p className="mt-1.5 text-[14.5px] text-[#7F7A69]">{running} running{risk > 0 && <> · <span style={{ color: HL.rose }}>{risk} at risk</span></>} · {done} completed</p>
        </div>
        {d.canCreate && <button type="button" onClick={() => setCreating(true)} className="btn-solid btn-rect"><Plus size={18} /> Create project</button>}
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SlidingTabs label="View" value={view} onChange={setView} items={[{ id: "portfolio", label: "Portfolio" }, { id: "timeline", label: "Timeline" }]} />
        <div className="relative w-full sm:ml-2 sm:w-72">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7F7A69]" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search projects" aria-label="Search projects" className="h-10 w-full rounded-lg bg-[var(--tab-bg)] pl-10 pr-3 text-[14px] text-fg outline-none" />
        </div>
        <Dropdown label="Health" value={health} onChange={setHealth} options={HEALTH_OPTS} />
        {view === "timeline" && (
          <label className="flex items-center gap-3 text-[13.5px] text-[#7F7A69] sm:ml-auto">
            Range <input type="range" min={1} max={12} step={1} value={months} onChange={(e) => setMonths(Number(e.target.value))} aria-label="Timeline range in months" className="zoom" />
            <span className="tabular w-14 text-fg">{months} {months === 1 ? "month" : "months"}</span>
          </label>
        )}
      </div>

      {rows.length === 0 ? (
        <div className="py-24 text-center"><p className="text-[16px] text-fg">{all.length === 0 ? "No projects yet" : "No projects match"}</p><p className="mt-1 text-[14px] text-[#7F7A69]">{all.length === 0 ? "A project groups tasks toward one goal and one deadline." : "Try a different search or filter."}</p></div>
      ) : view === "timeline" ? (
        <Timeline rows={rows} slug={slug} months={months} />
      ) : (
        <div className="overflow-x-auto">
          <div className="min-w-[900px]">
            <div className={`grid ${COLS} items-center gap-x-5 border-b border-line px-4 py-3 text-[12.5px] font-medium text-[#7F7A69]`}><span>Project</span><span>Health</span><span>Progress</span><span>Due</span><span>People</span><span /></div>
            <ul>
              {rows.map((p) => (
                <li key={p.id} onClick={() => router.push(`/${slug}/projects/${p.id}`)} className={`group grid ${COLS} cursor-pointer items-center gap-x-5 border-b border-line px-4 py-4 transition-colors hover:bg-hover`}>
                  <span className="min-w-0"><span className="block truncate text-[14.5px] font-medium text-fg">{p.name}</span><span className="mt-0.5 block truncate text-[13px] text-[#7F7A69]">{p.ownerName}{p.visibility === "PRIVATE" ? " · Private" : ""}</span></span>
                  <span><HealthMark h={p.health} /></span>
                  <span><span className="flex items-center gap-3"><span className="h-1 flex-1 overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${p.progress}%`, background: HEALTH[p.health].c }} /></span><span className="tabular w-9 text-right text-[13px] text-fg">{p.progress}%</span></span><span className="mt-1 block text-[12.5px] text-[#7F7A69]">{p.done} of {p.total} tasks{p.reason && <span style={{ color: HL.rose }}> · {p.reason}</span>}</span></span>
                  <span className="text-[13.5px]" style={p.health === "AT_RISK" && new Date(p.dueAt) < new Date() ? { color: HL.rose } : undefined}>{shortDate(p.dueAt)}</span>
                  <span className="text-[13.5px] text-[#7F7A69]">{p.memberCount}</span>
                  <span className="flex justify-end" onClick={(e) => e.stopPropagation()}>
                    <button type="button" onClick={() => pin(p)} aria-pressed={p.pinned} aria-label={p.pinned ? `Unpin ${p.name}` : `Pin ${p.name}`}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-opacity hover:bg-[#303030] ${p.pinned ? "" : "opacity-0 group-hover:opacity-100 focus:opacity-100"}`}>
                      <Pin size={16} fill={p.pinned ? HL.blue : "none"} style={{ color: p.pinned ? HL.blue : "#7F7A69" }} />
                    </button>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {creating && <ProjectForm mode="create" teams={d.options.teams} owners={d.options.owners} pickOwner={d.meRole === "ADMIN"} onClose={() => setCreating(false)} onDone={(id) => router.push(`/${slug}/projects/${id}`)} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}