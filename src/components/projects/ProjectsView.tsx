"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { GanttChartSquare, LayoutList, Lock, Plus, Search } from "lucide-react";
import FilterMenu from "../tasks/FilterMenu";
import NewProjectModal from "./NewProjectModal";
import { AvatarStack, Avatar } from "../team/teamUi";
import { PEOPLE } from "../team/teamData";
import { HealthPill, ProgressRing, dueText, fmtDate, useToday } from "./projectsUi";
import {
  HEALTH_ORDER,
  HEALTH_UI,
  PROJECTS,
  healthOf,
  healthReason,
  progressOf,
  scheduleOf,
  type Health,
  type Project,
} from "./projectsData";

type View = "portfolio" | "timeline";

const WIN_START = -21; // timeline window: 3 weeks back
const WIN_DAYS = 112; // 16 weeks
const pos = (off: number) => Math.min(100, Math.max(0, ((off - WIN_START) / WIN_DAYS) * 100));

type Props = { slug: string; userName: string; role: string | null | undefined };

export default function ProjectsView({ slug, userName, role }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const today = useToday();
  const isAdmin = role === "ADMIN";
  const canManage = isAdmin || role === "MANAGER";

  const nameOf = (id: string) => (id === "p1" ? userName : PEOPLE.find((p) => p.id === id)?.name ?? "Unknown");

  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [view, setView] = useState<View>("portfolio");
  const [query, setQuery] = useState("");
  const [fHealth, setFHealth] = useState<string[]>([]);
  const [fOwner, setFOwner] = useState<string[]>([]);
  const [creating, setCreating] = useState(canManage && params.get("new") === "1");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(id);
  }, [toast]);

  /* Who can see which project (the server must apply the same rule) */
  const canSee = (p: Project) =>
    isAdmin || p.visibility === "COMPANY" || p.memberIds.includes("p1") || p.ownerId === "p1";
  const visible = useMemo(() => projects.filter(canSee), [projects, isAdmin]); // eslint-disable-line react-hooks/exhaustive-deps

  const q = query.trim().toLowerCase();
  const list = useMemo(
    () =>
      visible.filter((p) => {
        if (fHealth.length && !fHealth.includes(healthOf(p))) return false;
        if (fOwner.length && !fOwner.includes(p.ownerId)) return false;
        if (!q) return true;
        return `${p.name} ${p.key} ${p.description} ${nameOf(p.ownerId)}`.toLowerCase().includes(q);
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [visible, fHealth, fOwner, q],
  );

  const groups = HEALTH_ORDER.map((h) => ({
    health: h,
    items: list.filter((p) => healthOf(p) === h).sort((a, b) => a.dueOff - b.dueOff),
  })).filter((g) => g.items.length > 0);

  const summary = {
    active: visible.filter((p) => p.status === "ACTIVE").length,
    risk: visible.filter((p) => healthOf(p) === "AT_RISK").length,
    soon: visible.filter((p) => p.status !== "COMPLETED" && p.dueOff >= 0 && p.dueOff <= 14).length,
    done: visible.filter((p) => p.status === "COMPLETED").length,
  };

  const owners = Array.from(new Set(visible.map((p) => p.ownerId)));

  const create = (v: Parameters<React.ComponentProps<typeof NewProjectModal>["onCreate"]>[0]) => {
    setProjects((l) => [
      {
        id: `pr-${Date.now()}`,
        key: v.key,
        name: v.name,
        description: v.description,
        status: v.startOff > 0 ? "PLANNING" : "ACTIVE",
        visibility: v.visibility,
        ownerId: v.ownerId,
        teamIds: v.teamIds,
        memberIds: Array.from(new Set([v.ownerId, "p1"])),
        startOff: v.startOff,
        dueOff: v.dueOff,
        total: 0,
        done: 0,
        overdue: 0,
        review: 0,
        milestones: [],
        tasks: [],
        activity: [{ id: "a0", who: "p1", text: "created the project", when: "just now" }],
      },
      ...l,
    ]);
    setCreating(false);
    setToast("Project created");
  };

  const weekLabels = Array.from({ length: WIN_DAYS / 7 }, (_, i) => ({
    left: ((i * 7) / WIN_DAYS) * 100,
    text: fmtDate(today, WIN_START + i * 7),
  }));

  const empty = (
    <div className="rounded-xl border border-dashed border-line px-4 py-16 text-center">
      <p className="text-[14px] text-fg">{visible.length === 0 ? "No projects yet" : "No projects match"}</p>
      <p className="mt-1 text-[13px] text-fg-muted">
        {visible.length === 0 ? "Projects group tasks toward one goal." : "Try a different search or filter."}
      </p>
      {visible.length === 0 && canManage && (
        <button type="button" onClick={() => setCreating(true)} className="mt-4 h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90">
          Create a project
        </button>
      )}
    </div>
  );

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      {/* Title row */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">Projects</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">
            {role === "EMPLOYEE" ? "Projects you are part of." : "Track goals, deadlines and how healthy each project is."}
          </p>
        </div>
        {canManage && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
          >
            <Plus size={15} strokeWidth={2} /> New project
          </button>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line lg:grid-cols-4">
        {[
          { k: "Active projects", v: summary.active, bad: false },
          { k: "At risk", v: summary.risk, bad: summary.risk > 0 },
          { k: "Due in 14 days", v: summary.soon, bad: false },
          { k: "Completed", v: summary.done, bad: false },
        ].map((s) => (
          <div key={s.k} className="bg-surface px-4 py-3">
            <p className="text-[12.5px] text-fg-muted">{s.k}</p>
            <p className={`tabular mt-1 text-[24px] font-semibold leading-none ${s.bad ? "text-danger" : "text-fg"}`}>{s.v}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="View" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
          {([
            { id: "portfolio", label: "Portfolio", icon: LayoutList },
            { id: "timeline", label: "Timeline", icon: GanttChartSquare },
          ] as const).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={view === id}
              onClick={() => setView(id)}
              className={`flex h-8 items-center gap-2 rounded-md px-3 text-[13.5px] transition-colors duration-100 ${
                view === id ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"
              }`}
            >
              <Icon size={14} strokeWidth={1.7} /> {label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:ml-1 sm:w-60">
          <Search size={15} strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            aria-label="Search projects"
            className="h-8 w-full rounded-lg border border-line bg-transparent pl-8 pr-3 text-[13px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-line-strong"
          />
        </div>

        <FilterMenu
          label="Health"
          selected={fHealth}
          onChange={setFHealth}
          options={HEALTH_ORDER.map((h) => ({ value: h, label: HEALTH_UI[h].label }))}
        />
        {role !== "EMPLOYEE" && (
          <FilterMenu
            label="Owner"
            selected={fOwner}
            onChange={setFOwner}
            options={owners.map((o) => ({ value: o, label: o === "p1" ? `${userName} (you)` : nameOf(o) }))}
          />
        )}
      </div>

      {/* PORTFOLIO */}
      {view === "portfolio" && (
        <div className="mt-6 space-y-7">
          {groups.length === 0
            ? empty
            : groups.map(({ health, items }) => (
                <section key={health} aria-label={HEALTH_UI[health].label}>
                  <div className="mb-2 flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${HEALTH_UI[health].dot}`} />
                    <h2 className="text-[13.5px] font-semibold text-fg">{HEALTH_UI[health].label}</h2>
                    <span className="tabular text-[12.5px] text-fg-muted">{items.length}</span>
                  </div>

                  <ul className="overflow-hidden rounded-xl border border-line bg-surface">
                    {items.map((p, i) => {
                      const h = healthOf(p);
                      const reason = healthReason(p);
                      const pct = progressOf(p);
                      return (
                        <li key={p.id} className={i > 0 ? "border-t border-line" : ""}>
                          <Link
                            href={`/${slug}/projects/${p.id}`}
                            className="grid items-center gap-x-4 gap-y-2 px-4 py-3.5 transition-colors duration-100 hover:bg-hover md:grid-cols-[minmax(0,2.4fr)_130px_120px_130px_110px]"
                          >
                            <span className="min-w-0">
                              <span className="flex items-center gap-2">
                                <span className="font-mono text-[11.5px] text-fg-muted">{p.key}</span>
                                <span className="truncate text-[14.5px] font-semibold text-fg">{p.name}</span>
                                {p.visibility === "PRIVATE" && (
                                  <Lock size={12} strokeWidth={1.8} className="shrink-0 text-fg-muted" aria-label="Private" />
                                )}
                              </span>
                              <span className="mt-0.5 block truncate text-[12.5px] text-fg-muted">
                                {reason ? <span className="text-danger">{reason} · </span> : null}
                                {p.description}
                              </span>
                            </span>

                            <span className="flex items-center gap-2">
                              <Avatar name={nameOf(p.ownerId)} size={24} />
                              <span className="truncate text-[12.5px] text-fg-secondary">
                                {p.ownerId === "p1" ? "You" : nameOf(p.ownerId).split(" ")[0]}
                              </span>
                            </span>

                            <span className="flex items-center gap-2.5">
                              <ProgressRing value={pct} health={h} />
                              <span className="tabular text-[12px] text-fg-muted">
                                {p.done}/{p.total}
                                <span className="block">tasks</span>
                              </span>
                            </span>

                            <span
                              className={`text-[12.5px] ${p.dueOff < 0 && p.status !== "COMPLETED" ? "text-danger" : "text-fg-secondary"}`}
                              suppressHydrationWarning
                            >
                              {p.status === "COMPLETED" ? `Done ${fmtDate(today, p.dueOff)}` : dueText(p.dueOff, today)}
                            </span>

                            <span className="flex md:justify-end">
                              <AvatarStack names={p.memberIds.map(nameOf)} max={3} size={24} />
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
        </div>
      )}

      {/* TIMELINE */}
      {view === "timeline" && (
        <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface">
          {list.length === 0 ? (
            <div className="p-4">{empty}</div>
          ) : (
            <div className="overflow-x-auto">
              <div className="min-w-[980px]">
                {/* Week header */}
                <div className="flex border-b border-line bg-inset/50">
                  <div className="w-[230px] shrink-0 px-4 py-2 text-[12px] text-fg-muted">Project</div>
                  <div className="relative h-8 flex-1">
                    {weekLabels.map((w, i) => (
                      <span
                        key={i}
                        style={{ left: `${w.left}%` }}
                        className="absolute top-2 border-l border-line pl-1.5 text-[11px] text-fg-muted"
                        suppressHydrationWarning
                      >
                        {w.text}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Rows */}
                <div className="relative">
                  {/* Today line */}
                  <div className="pointer-events-none absolute inset-y-0 left-[230px] right-0 z-10">
                    <span
                      style={{ left: `${pos(0)}%` }}
                      className="absolute inset-y-0 w-px bg-fg/60"
                      aria-hidden="true"
                    />
                    <span
                      style={{ left: `${pos(0)}%` }}
                      className="absolute top-0 -translate-x-1/2 rounded-b-md bg-fg px-1.5 py-px text-[10px] font-medium text-app"
                    >
                      Today
                    </span>
                  </div>

                  {[...list].sort((a, b) => a.startOff - b.startOff).map((p, i) => {
                    const h = healthOf(p);
                    const ui = HEALTH_UI[h];
                    const left = pos(p.startOff);
                    const right = pos(p.dueOff);
                    const width = Math.max(1.5, right - left);
                    const pct = progressOf(p);
                    return (
                      <Link
                        key={p.id}
                        href={`/${slug}/projects/${p.id}`}
                        className={`flex items-stretch transition-colors duration-100 hover:bg-hover ${i > 0 ? "border-t border-line" : ""}`}
                      >
                        <div className="flex w-[230px] shrink-0 items-center gap-2.5 px-4 py-3">
                          <span className={`h-2 w-2 shrink-0 rounded-full ${ui.dot}`} />
                          <span className="min-w-0">
                            <span className="block truncate text-[13.5px] font-medium text-fg">{p.name}</span>
                            <span className="block truncate text-[11.5px] text-fg-muted">
                              {p.ownerId === "p1" ? "You" : nameOf(p.ownerId)} · {pct}%
                            </span>
                          </span>
                        </div>
                        <div className="relative flex-1">
                          <span
                            style={{ left: `${left}%`, width: `${width}%` }}
                            className="absolute top-1/2 h-5 -translate-y-1/2 overflow-hidden rounded-md"
                            title={`${p.name}: ${pct}% done`}
                          >
                            <span className={`absolute inset-0 opacity-25 ${ui.bar}`} />
                            <span className={`absolute inset-y-0 left-0 ${ui.bar}`} style={{ width: `${pct}%` }} />
                          </span>
                          {p.milestones.map((m) => {
                            if (m.dueOff < WIN_START || m.dueOff > WIN_START + WIN_DAYS) return null;
                            return (
                              <span
                                key={m.id}
                                title={m.name}
                                style={{ left: `${pos(m.dueOff)}%` }}
                                className={`absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-surface ${
                                  m.done ? "bg-fg" : "bg-fg-muted"
                                }`}
                              />
                            );
                          })}
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
          <p className="border-t border-line px-4 py-2 text-[12px] text-fg-muted">
            The darker part of each bar is finished work. Diamonds are milestones.
          </p>
        </div>
      )}

      {creating && <NewProjectModal userId="p1" existing={projects} onClose={() => setCreating(false)} onCreate={create} />}

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-2 text-[13px] font-medium text-app">
          {toast}
        </div>
      )}
    </div>
  );
}