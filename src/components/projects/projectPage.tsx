
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  GanttChartSquare,
  LayoutList,
  Lock,
  Plus,
  Search,
  RefreshCw,
  ArrowUpRight,
  CalendarDays,
  FolderKanban,
} from "lucide-react";

import {
  Bar,
  HEALTH,
  HEALTH_ORDER,
  HealthTag,
  dueIn,
  shortDate,
  STATUS_LABEL,
} from "./projectUi";

import {
  useProjectList,
  type ProjectRow,
  type Health,
} from "../../hook/projects/useProjects";
import ProjectForm from "./projectForm";

type View = "portfolio" | "timeline";

const sel =
  "h-11 rounded-lg border border-line bg-surface px-3 text-[14px] text-fg outline-none focus:border-line-strong";

function Timeline({
  slug,
  rows,
}: {
  slug: string;
  rows: ProjectRow[];
}) {
  const now = Date.now();

  if (!rows.length) {
    return (
      <div className="rounded-2xl border border-line bg-surface py-16 text-center">
        <CalendarDays className="mx-auto mb-3 text-fg-muted" size={28} />
        <p className="text-[16px] font-medium text-fg">
          No projects to display
        </p>
        <p className="mt-1 text-sm text-fg-muted">
          Projects will appear here when they are available.
        </p>
      </div>
    );
  }

  const t = (s: string) => new Date(s).getTime();

  const start =
    Math.min(...rows.map((r) => t(r.startAt)), now) -
    7 * 86400000;

  const end =
    Math.max(...rows.map((r) => t(r.dueAt)), now) +
    7 * 86400000;

  const span = Math.max(end - start, 1);

  const pos = (ms: number) =>
    Math.min(100, Math.max(0, ((ms - start) / span) * 100));

  const ticks = Array.from(
    { length: 6 },
    (_, i) => start + (span * i) / 5
  );

  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
      <div className="min-w-[900px]">
        <div className="flex border-b border-line bg-inset/50">
          <div className="w-[260px] shrink-0 px-5 py-3 text-sm text-fg-muted">
            Project
          </div>

          <div className="relative h-11 flex-1">
            {ticks.map((x, i) => (
              <span
                key={i}
                style={{ left: `${pos(x)}%` }}
                className="absolute top-3 border-l border-line pl-2 text-xs text-fg-muted"
              >
                {shortDate(new Date(x).toISOString())}
              </span>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-[260px] right-0 z-10">
            <span
              style={{ left: `${pos(now)}%` }}
              className="absolute inset-y-0 w-px bg-olive"
            />

            <span
              style={{ left: `${pos(now)}%` }}
              className="absolute top-0 -translate-x-1/2 rounded-b-md bg-olive px-2 py-0.5 text-xs font-medium text-app"
            >
              Today
            </span>
          </div>

          {rows.map((p, i) => {
            const left = pos(t(p.startAt));
            const right = pos(t(p.dueAt));
            const width = Math.max(1.5, right - left);

            return (
              <Link
                key={p.id}
                href={`/${slug}/projects/${p.id}`}
                className={`flex items-stretch hover:bg-hover ${
                  i ? "border-t border-line" : ""
                }`}
              >
                <div className="flex w-[260px] shrink-0 items-center gap-3 px-5 py-4">
                  <span
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      HEALTH[p.health].dot
                    }`}
                  />

                  <span className="min-w-0">
                    <span className="block truncate text-[15px] font-medium text-fg">
                      {p.name}
                    </span>

                    <span className="block text-xs text-fg-muted">
                      {p.progress}% complete
                    </span>
                  </span>
                </div>

                <div className="relative flex-1">
                  <span
                    style={{
                      left: `${left}%`,
                      width: `${width}%`,
                    }}
                    className="absolute top-1/2 h-6 -translate-y-1/2 overflow-hidden rounded-md"
                    title={`${p.name}: ${p.progress}% complete`}
                  >
                    <span
                      className={`absolute inset-0 opacity-25 ${
                        HEALTH[p.health].bar
                      }`}
                    />

                    <span
                      className={`absolute inset-y-0 left-0 ${
                        HEALTH[p.health].bar
                      }`}
                      style={{ width: `${p.progress}%` }}
                    />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      <p className="border-t border-line px-5 py-3 text-sm text-fg-muted">
        The darker part of each bar represents completed work.
      </p>
    </div>
  );
}

function ProjectCard({
  project,
  slug,
}: {
  project: ProjectRow;
  slug: string;
}) {
  return (
    <Link
      href={`/${slug}/projects/${project.id}`}
      className="group block rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong hover:bg-hover/50"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-inset text-fg-secondary">
            <FolderKanban size={20} strokeWidth={1.7} />
          </div>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-[17px] font-semibold text-fg">
                {project.name}
              </h3>

              {project.visibility === "PRIVATE" && (
                <Lock
                  size={14}
                  className="shrink-0 text-fg-muted"
                  aria-label="Private project"
                />
              )}
            </div>

            <p className="mt-1 text-xs text-fg-muted">
              {project.key} · Owned by {project.ownerName}
            </p>
          </div>
        </div>

        <HealthTag h={project.health} />
      </div>

      {project.description && (
        <p className="mt-4 line-clamp-2 text-sm leading-6 text-fg-secondary">
          {project.description}
        </p>
      )}

      <div className="mt-5">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm text-fg-muted">
            Project progress
          </span>

          <span className="text-sm font-semibold tabular-nums text-fg">
            {project.progress}%
          </span>
        </div>

        <Bar
          value={project.progress}
          tone={HEALTH[project.health].bar}
        />
      </div>

      <div className="mt-5 grid grid-cols-3 gap-3 border-t border-line pt-4">
        <div>
          <p className="text-xs text-fg-muted">Tasks</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-fg">
            {project.total}
          </p>
        </div>

        <div>
          <p className="text-xs text-fg-muted">Completed</p>
          <p className="mt-1 text-lg font-semibold tabular-nums text-fg">
            {project.done}
          </p>
        </div>

        <div>
          <p className="text-xs text-fg-muted">Overdue</p>
          <p
            className={`mt-1 text-lg font-semibold tabular-nums ${
              project.overdue > 0 ? "text-clay" : "text-fg"
            }`}
          >
            {project.overdue}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-fg-muted">
        <span className="flex items-center gap-1.5">
          <CalendarDays size={14} />
          {dueIn(project.dueAt, project.status === "COMPLETED")}
        </span>

        <span className="flex items-center gap-1.5">
          {project.memberCount} people
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </span>
      </div>
    </Link>
  );
}

export default function ProjectsPage({
  slug,
}: {
  slug: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const list = useProjectList();

  const [view, setView] = useState<View>("portfolio");
  const [q, setQ] = useState("");
  const [health, setHealth] = useState("");
  const [creating, setCreating] = useState(
    params.get("new") === "1"
  );

  const d = list.data;

  const shown = useMemo(() => {
    const search = q.trim().toLowerCase();

    return (d?.projects ?? []).filter((p) => {
      const matchesHealth =
        !health || p.health === health;

      const matchesSearch =
        !search ||
        `${p.name} ${p.description} ${p.ownerName} ${p.key}`
          .toLowerCase()
          .includes(search);

      return matchesHealth && matchesSearch;
    });
  }, [d, q, health]);

  if (list.loading) {
    return (
      <div
        className="page-width px-5 pt-2 md:px-6"
        aria-busy="true"
      >
        <div className="mb-8 h-14 w-64 animate-pulse rounded bg-active" />

        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="mb-3 h-32 animate-pulse rounded-xl bg-active"
          />
        ))}
      </div>
    );
  }

  if (!d) {
    return (
      <div className="page-width px-5 pt-6 md:px-6">
        <div className="rounded-2xl border border-dashed border-line px-4 py-16 text-center">
          <FolderKanban
            size={30}
            className="mx-auto mb-4 text-fg-muted"
          />

          <p className="text-lg font-medium text-fg">
            Could not load projects
          </p>

          <p className="mt-2 text-sm text-fg-muted">
            {list.error}
          </p>

          <button
            type="button"
            onClick={list.reload}
            className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-fg px-5 text-sm font-medium text-app"
          >
            <RefreshCw size={15} />
            Try again
          </button>
        </div>
      </div>
    );
  }

  const groups = HEALTH_ORDER
    .map((h) => ({
      health: h,
      items: shown.filter((p) => p.health === h),
    }))
    .filter((g) => g.items.length > 0);

  const live = d.projects.filter(
    (p) =>
      p.status === "ACTIVE" ||
      p.status === "PLANNING"
  ).length;

  const attention = d.projects.filter(
    (p) => p.health === "AT_RISK"
  ).length;

  const completed = d.projects.filter(
    (p) => p.status === "COMPLETED"
  ).length;

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      {/* HEADER */}
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-tight text-fg">
            Projects
          </h1>

          <p className="mt-1 text-[16px] text-fg-muted">
            {d.meRole === "EMPLOYEE"
              ? "Projects you can see."
              : "Goals, deadlines and how each project is progressing."}
          </p>
        </div>

        {d.canCreate && (
          <button
            type="button"
            onClick={() => setCreating(true)}
            className="flex h-12 items-center gap-2 rounded-lg bg-fg px-6 text-sm font-medium text-app hover:opacity-90"
          >
            <Plus size={18} />
            New project
          </button>
        )}
      </div>

      {/* OVERVIEW */}
      <div className="mb-7 grid grid-cols-3 gap-px overflow-hidden rounded-2xl border border-line bg-line">
        {[
          { label: "Running", value: live },
          { label: "Need attention", value: attention },
          { label: "Completed", value: completed },
        ].map((item) => (
          <div
            key={item.label}
            className="bg-surface px-4 py-5 sm:px-6"
          >
            <p className="text-sm text-fg-muted">
              {item.label}
            </p>

            <p className="mt-2 text-3xl font-semibold leading-none tabular-nums text-fg">
              {item.value}
            </p>
          </div>
        ))}
      </div>

      {/* TOOLBAR */}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div
          role="tablist"
          aria-label="Project view"
          className="flex gap-0.5 rounded-lg bg-inset p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={view === "portfolio"}
            onClick={() => setView("portfolio")}
            className={`flex h-9 items-center gap-2 rounded-md px-4 text-sm ${
              view === "portfolio"
                ? "bg-active font-medium text-fg"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            <LayoutList size={16} />
            Portfolio
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={view === "timeline"}
            onClick={() => setView("timeline")}
            className={`flex h-9 items-center gap-2 rounded-md px-4 text-sm ${
              view === "timeline"
                ? "bg-active font-medium text-fg"
                : "text-fg-muted hover:text-fg"
            }`}
          >
            <GanttChartSquare size={16} />
            Timeline
          </button>
        </div>

        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted"
          />

          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search projects..."
            className={`${sel} w-full pl-10`}
          />
        </div>

        <select
          value={health}
          onChange={(e) => setHealth(e.target.value)}
          aria-label="Filter by project health"
          className={sel}
        >
          <option value="">All health</option>

          {HEALTH_ORDER.map((h) => (
            <option key={h} value={h}>
              {HEALTH[h].label}
            </option>
          ))}
        </select>

        {(q || health) && (
          <button
            type="button"
            onClick={() => {
              setQ("");
              setHealth("");
            }}
            className="h-10 px-2 text-sm text-fg-muted hover:text-fg"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* RESULTS */}
      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface px-5 py-16 text-center">
          <FolderKanban
            size={30}
            className="mx-auto mb-4 text-fg-muted"
          />

          <h2 className="text-lg font-semibold text-fg">
            {d.projects.length === 0
              ? "No projects yet"
              : "No matching projects"}
          </h2>

          <p className="mt-2 text-sm text-fg-muted">
            {d.projects.length === 0
              ? "Create your first project to start organizing company work."
              : "Try changing your search or filters."}
          </p>

          {d.canCreate && d.projects.length === 0 && (
            <button
              type="button"
              onClick={() => setCreating(true)}
              className="mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-fg px-5 text-sm font-medium text-app"
            >
              <Plus size={16} />
              Create project
            </button>
          )}
        </div>
      ) : view === "timeline" ? (
        <Timeline slug={slug} rows={shown} />
      ) : (
        <div className="space-y-8">
          {groups.map((group) => (
            <section key={group.health}>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      HEALTH[group.health].dot
                    }`}
                  />

                  <h2 className="text-lg font-semibold text-fg">
                    {HEALTH[group.health].label}
                  </h2>

                  <span className="text-sm text-fg-muted">
                    {group.items.length}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {group.items.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    slug={slug}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* CREATE PROJECT MODAL */}
      {creating && (
        <ProjectForm
          mode="create"
          teams={d.options.teams}
          owners={d.options.owners}
          pickOwner={d.meRole === "ADMIN"}
          onClose={() => setCreating(false)}
          onDone={(id) => {
            setCreating(false);
            router.push(`/${slug}/projects/${id}`);
          }}
        />
      )}
    </div>
  );
}
