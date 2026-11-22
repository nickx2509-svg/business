"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronsUp,
  Download,
  FileText,
  Image as ImageIcon,
  Minus,
  Mic,
  Plus,
  Search,
  Type,
  X,
} from "lucide-react";
import FilterMenu from "./FilterMenu";
import CreateTaskPanel from "./CreateTaskPanel";
import StatusMenu from "./StatusMenu";
import TaskModal from "./TaskModal";
import { applyAction, type Action } from "./taskFlow";
import {
  DONE,
  DUMMY_TASKS,
  PEOPLE,
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  PROJECTS,
  PROOF_LABEL,
  STATUS_META,
  STATUS_ORDER,
  type Priority,
  type ProofType,
  type Status,
  type Task,
} from "./tasksData";

type TabId = "all" | "mine" | "review" | "overdue" | "done";
type SortKey = "status" | "title" | "assignee" | "project" | "priority" | "due";

const PAGE_SIZE = 10;

const PROOF_ICON: Record<ProofType, typeof ImageIcon> = {
  IMAGE: ImageIcon,
  TEXT: Type,
  FILE: FileText,
  VOICE: Mic,
};

const PRIORITY_ICON: Record<Priority, { icon: typeof Minus; cls: string }> = {
  URGENT: { icon: ChevronsUp, cls: "text-danger" },
  HIGH: { icon: ChevronUp, cls: "text-warning" },
  MEDIUM: { icon: Minus, cls: "text-fg-muted" },
  LOW: { icon: ChevronDown, cls: "text-fg-muted" },
};

const isOverdue = (t: Task) => t.dueIn !== null && t.dueIn < 0 && !DONE.includes(t.status);

function dueLabel(dueIn: number | null, today: Date | null) {
  if (dueIn === null) return "No date";
  if (dueIn === 0) return "Today";
  if (dueIn === 1) return "Tomorrow";
  if (dueIn === -1) return "Yesterday";
  if (!today) return "";
  const d = new Date(today);
  d.setDate(d.getDate() + dueIn);
  return new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(d);
}

const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

function Avatar({ name }: { name: string }) {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-active text-[11px] font-medium text-fg">
      {(Array.from(name.trim())[0] ?? "?").toUpperCase()}
    </span>
  );
}

function Checkbox({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`flex h-4 w-4 items-center justify-center rounded border transition-colors duration-100 ${
        checked ? "border-fg bg-fg text-app" : "border-line-strong hover:border-fg-muted"
      }`}
    >
      {checked && <Check size={11} strokeWidth={3} />}
    </button>
  );
}

function SortHead({
  label,
  k,
  sort,
  onSort,
  className = "",
}: {
  label: string;
  k: SortKey;
  sort: { key: SortKey; dir: "asc" | "desc" };
  onSort: (k: SortKey) => void;
  className?: string;
}) {
  const active = sort.key === k;
  return (
    <th scope="col" className={`px-3 py-2 text-left font-normal ${className}`}>
      <button
        type="button"
        onClick={() => onSort(k)}
        className={`flex items-center gap-1 text-[12px] transition-colors duration-100 hover:text-fg ${
          active ? "text-fg" : "text-fg-muted"
        }`}
      >
        {label}
        {active && (sort.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 7 }).map((_, i) => (
        <tr key={i} className="border-t border-line">
          <td colSpan={8} className="px-3 py-3">
            <div className="h-4 animate-pulse rounded bg-active" style={{ width: `${55 + ((i * 13) % 40)}%` }} />
          </td>
        </tr>
      ))}
    </>
  );
}

type Props = { slug: string; userName: string; role: string | null | undefined };

export default function TasksView({ userName, role }: Props) {
  const params = useSearchParams();
  const isEmployee = role === "EMPLOYEE";
  const canVerify = role === "ADMIN" || role === "MANAGER";
  const actor = { name: userName, role };

  /* Home page links: ?filter=review, overdue, open, verified, rejected */
  const initial = useMemo(() => {
    const f = params.get("filter");
    const tab: TabId =
      f === "review" ? "review" : f === "overdue" ? "overdue" : f === "verified" ? "done" : "all";
    return { tab, rejected: f === "rejected" };
    // read once on first render
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [tasks, setTasks] = useState<Task[]>(() =>
    DUMMY_TASKS.map((t) => ({
      ...t,
      assignee: t.assignee === "ME" ? userName : t.assignee,
      createdBy: t.createdBy === "ME" ? userName : t.createdBy,
    })),
  );
  const [openId, setOpenId] = useState<string | null>(params.get("task"));
  const [loading, setLoading] = useState(true);
  const [today, setToday] = useState<Date | null>(null);
  const [tab, setTab] = useState<TabId>(initial.tab);
  const [query, setQuery] = useState("");
  const [fStatus, setFStatus] = useState<string[]>(initial.rejected ? ["REJECTED"] : []);
  const [fAssignee, setFAssignee] = useState<string[]>([]);
  const [fProject, setFProject] = useState<string[]>([]);
  const [fPriority, setFPriority] = useState<string[]>([]);
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "due", dir: "asc" });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [creating, setCreating] = useState(params.get("new") === "1");

  const updateTask = (t: Task) => setTasks((list) => list.map((x) => (x.id === t.id ? t : x)));
  const runAction = (t: Task, a: Action) => updateTask(applyAction(t, a, actor));
  const openTask = tasks.find((t) => t.id === openId) ?? null;

  useEffect(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    setToday(d);
    const id = setTimeout(() => setLoading(false), 450); // fake loading, dummy data only
    return () => clearTimeout(id);
  }, []);

  /* Employees only ever see their own tasks */
  const base = useMemo(
    () => (isEmployee ? tasks.filter((t) => t.assignee === userName) : tasks),
    [tasks, isEmployee, userName],
  );

  const inTab = (t: Task, id: TabId) =>
    id === "all"
      ? !DONE.includes(t.status)
      : id === "mine"
        ? t.assignee === userName && !DONE.includes(t.status)
        : id === "review"
          ? t.status === "AWAITING_VERIFICATION"
          : id === "overdue"
            ? isOverdue(t)
            : DONE.includes(t.status);

  const tabs: { id: TabId; label: string }[] = [
    { id: "all", label: "All" },
    ...(isEmployee ? [] : [{ id: "mine" as TabId, label: "My tasks" }]),
    ...(canVerify ? [{ id: "review" as TabId, label: "To verify" }] : []),
    { id: "overdue", label: "Overdue" },
    { id: "done", label: "Done" },
  ];

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const t of tabs) c[t.id] = base.filter((x) => inTab(x, t.id)).length;
    return c;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, tab, role]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = base.filter((t) => {
      if (!inTab(t, tab)) return false;
      if (q && !`${t.title} ${t.key} ${t.assignee} ${t.project}`.toLowerCase().includes(q)) return false;
      if (fStatus.length && !fStatus.includes(t.status)) return false;
      if (fAssignee.length && !fAssignee.includes(t.assignee)) return false;
      if (fProject.length && !fProject.includes(t.project)) return false;
      if (fPriority.length && !fPriority.includes(t.priority)) return false;
      return true;
    });

    const dir = sort.dir === "asc" ? 1 : -1;
    const val = (t: Task): string | number => {
      switch (sort.key) {
        case "status":
          return STATUS_ORDER.indexOf(t.status);
        case "priority":
          return PRIORITY_ORDER.indexOf(t.priority);
        case "due":
          return t.dueIn ?? 9999;
        case "title":
          return t.title.toLowerCase();
        case "assignee":
          return t.assignee.toLowerCase();
        default:
          return t.project.toLowerCase();
      }
    };
    return [...list].sort((a, b) => {
      const x = val(a);
      const y = val(b);
      return (x < y ? -1 : x > y ? 1 : 0) * dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, tab, query, fStatus, fAssignee, fProject, fPriority, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, pages);
  const rows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = !!(query || fStatus.length || fAssignee.length || fProject.length || fPriority.length);

  const resetPage = () => setPage(1);
  const clearFilters = () => {
    setQuery("");
    setFStatus([]);
    setFAssignee([]);
    setFProject([]);
    setFPriority([]);
    resetPage();
  };

  const onSort = (key: SortKey) => {
    setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
    resetPage();
  };

  const allOnPageSelected = rows.length > 0 && rows.every((r) => selected.has(r.id));
  const togglePage = () =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (allOnPageSelected) rows.forEach((r) => next.delete(r.id));
      else rows.forEach((r) => next.add(r.id));
      return next;
    });
  const toggleOne = (id: string) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const exportCsv = () => {
    const source = selected.size ? filtered.filter((t) => selected.has(t.id)) : filtered;
    const head = ["Key", "Title", "Status", "Priority", "Assignee", "Project", "Due", "Proof"];
    const body = source.map((t) =>
      [
        t.key,
        t.title,
        STATUS_META[t.status].label,
        PRIORITY_LABEL[t.priority],
        t.assignee,
        t.project,
        dueLabel(t.dueIn, today),
        t.proof ? PROOF_LABEL[t.proof] : "None",
      ]
        .map(csvCell)
        .join(","),
    );
    const blob = new Blob([[head.map(csvCell).join(","), ...body].join("\n")], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tasks.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const chips: { label: string; clear: () => void }[] = [
    ...fStatus.map((v) => ({
      label: STATUS_META[v as Status].label,
      clear: () => setFStatus((s) => s.filter((x) => x !== v)),
    })),
    ...fAssignee.map((v) => ({ label: v, clear: () => setFAssignee((s) => s.filter((x) => x !== v)) })),
    ...fProject.map((v) => ({ label: v, clear: () => setFProject((s) => s.filter((x) => x !== v)) })),
    ...fPriority.map((v) => ({
      label: PRIORITY_LABEL[v as Priority],
      clear: () => setFPriority((s) => s.filter((x) => x !== v)),
    })),
  ];

  const nextKey = Math.max(...tasks.map((t) => Number(t.key.split("-")[1]) || 0), 0) + 1;

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      {/* Title row */}
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">Tasks</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">
            {isEmployee ? "Work assigned to you." : "Assign work, collect proof, verify results."}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
        >
          <Plus size={16} strokeWidth={2} />
          New task
        </button>
      </div>

      {/* Tabs */}
      <div role="tablist" aria-label="Task views" className="flex gap-1 overflow-x-auto border-b border-line">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => {
              setTab(t.id);
              resetPage();
              setSelected(new Set());
            }}
            className={`-mb-px flex h-9 shrink-0 items-center gap-2 border-b-2 px-3 text-[13.5px] transition-colors duration-100 ${
              tab === t.id ? "border-fg text-fg" : "border-transparent text-fg-muted hover:text-fg"
            }`}
          >
            {t.label}
            <span className="tabular text-[12px] text-fg-muted">{counts[t.id] ?? 0}</span>
          </button>
        ))}
      </div>

      {/* Search and filters */}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            strokeWidth={1.6}
            className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted"
          />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              resetPage();
            }}
            placeholder="Search tasks"
            aria-label="Search tasks"
            className="h-8 w-full rounded-lg border border-line bg-transparent pl-8 pr-3 text-[13px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-line-strong"
          />
        </div>

        <FilterMenu
          label="Status"
          selected={fStatus}
          onChange={(v) => {
            setFStatus(v);
            resetPage();
          }}
          options={STATUS_ORDER.map((s) => ({ value: s, label: STATUS_META[s].label }))}
        />
        {!isEmployee && (
          <FilterMenu
            label="Assignee"
            selected={fAssignee}
            onChange={(v) => {
              setFAssignee(v);
              resetPage();
            }}
            options={[userName, ...PEOPLE].map((p) => ({ value: p, label: p === userName ? `${p} (you)` : p }))}
          />
        )}
        <FilterMenu
          label="Project"
          selected={fProject}
          onChange={(v) => {
            setFProject(v);
            resetPage();
          }}
          options={PROJECTS.map((p) => ({ value: p, label: p }))}
        />
        <FilterMenu
          label="Priority"
          selected={fPriority}
          onChange={(v) => {
            setFPriority(v);
            resetPage();
          }}
          options={PRIORITY_ORDER.map((p) => ({ value: p, label: PRIORITY_LABEL[p] }))}
        />

        <div className="ml-auto">
          <button
            type="button"
            onClick={exportCsv}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            <Download size={14} strokeWidth={1.6} />
            Export
          </button>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
          {chips.map((c) => (
            <span
              key={c.label}
              className="flex h-6 items-center gap-1 rounded-md bg-active pl-2 pr-1 text-[12px] text-fg"
            >
              {c.label}
              <button
                type="button"
                onClick={c.clear}
                aria-label={`Remove filter ${c.label}`}
                className="flex h-4 w-4 items-center justify-center rounded text-fg-muted hover:text-fg"
              >
                <X size={11} strokeWidth={2} />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={clearFilters}
            className="px-1.5 text-[12px] text-fg-muted transition-colors duration-100 hover:text-fg"
          >
            Clear all
          </button>
        </div>
      )}

      {/* Selection bar */}
      {selected.size > 0 && (
        <div className="mt-3 flex items-center gap-3 rounded-lg border border-line bg-surface px-3 py-2 text-[13px]">
          <span className="text-fg">{selected.size} selected</span>
          <button
            type="button"
            onClick={exportCsv}
            className="text-fg-secondary transition-colors duration-100 hover:text-fg"
          >
            Export selected
          </button>
          <button
            type="button"
            onClick={() => setSelected(new Set())}
            className="ml-auto text-fg-muted transition-colors duration-100 hover:text-fg"
          >
            Clear
          </button>
        </div>
      )}

      {/* Table */}
      <div className="mt-3 overflow-hidden rounded-xl border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] border-collapse text-[13.5px]">
            <thead>
              <tr className="bg-inset/50">
                <th scope="col" className="w-10 py-2 pl-4 pr-1 text-left">
                  <Checkbox checked={allOnPageSelected} onChange={togglePage} label="Select all on this page" />
                </th>
                <SortHead label="Status" k="status" sort={sort} onSort={onSort} className="w-[190px]" />
                <SortHead label="Task" k="title" sort={sort} onSort={onSort} />
                <SortHead label="Assignee" k="assignee" sort={sort} onSort={onSort} className="w-[150px]" />
                <SortHead label="Project" k="project" sort={sort} onSort={onSort} className="w-[130px]" />
                <SortHead label="Priority" k="priority" sort={sort} onSort={onSort} className="w-[100px]" />
                <SortHead label="Due" k="due" sort={sort} onSort={onSort} className="w-[110px]" />
                <th scope="col" className="w-12 px-3 py-2 text-left text-[12px] font-normal text-fg-muted">
                  Proof
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <SkeletonRows />
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <p className="text-[14px] text-fg">
                      {base.length === 0 ? "No tasks yet" : "No tasks match these filters"}
                    </p>
                    <p className="mt-1 text-[13px] text-fg-muted">
                      {base.length === 0
                        ? "Create the first task to get started."
                        : "Try a different search or clear the filters."}
                    </p>
                    <div className="mt-4">
                      {base.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => setCreating(true)}
                          className="h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90"
                        >
                          New task
                        </button>
                      ) : (
                        hasFilters && (
                          <button
                            type="button"
                            onClick={clearFilters}
                            className="h-8 rounded-lg border border-line px-3 text-[13px] text-fg-secondary hover:bg-hover hover:text-fg"
                          >
                            Clear filters
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                rows.map((t) => {
                  const over = isOverdue(t);
                  const P = PRIORITY_ICON[t.priority];
                  const ProofIcon = t.proof ? PROOF_ICON[t.proof] : null;
                  const isSel = selected.has(t.id);
                  return (
                    <tr
                      key={t.id}
                      onClick={() => setOpenId(t.id)}
                      className={`group cursor-pointer border-t border-line transition-colors duration-100 hover:bg-hover ${
                        isSel ? "bg-hover" : ""
                      }`}
                    >
                      <td className="py-2.5 pl-4 pr-1">
                        <Checkbox checked={isSel} onChange={() => toggleOne(t.id)} label={`Select ${t.title}`} />
                      </td>
                      <td className="px-3 py-2.5">
                        <StatusMenu
                          task={t}
                          actor={actor}
                          onAction={(a) => runAction(t, a)}
                          onOpen={() => setOpenId(t.id)}
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="flex min-w-0 items-baseline gap-2">
                          <span className="tabular shrink-0 font-mono text-[12px] text-fg-muted">{t.key}</span>
                          <span className="truncate font-medium text-fg">{t.title}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-2">
                          <Avatar name={t.assignee} />
                          <span className="truncate text-fg-secondary">
                            {t.assignee === userName ? "You" : t.assignee}
                          </span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5 text-fg-secondary">
                        <span className="block truncate">{t.project}</span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="flex items-center gap-1.5 text-fg-secondary">
                          <P.icon size={15} strokeWidth={2} className={P.cls} />
                          <span className="text-[13px]">{PRIORITY_LABEL[t.priority]}</span>
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span
                          className={`text-[13px] ${over ? "font-medium text-danger" : "text-fg-secondary"}`}
                          suppressHydrationWarning
                        >
                          {dueLabel(t.dueIn, today)}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        {ProofIcon ? (
                          <span title={`Proof: ${PROOF_LABEL[t.proof as ProofType]}`}>
                            <ProofIcon size={15} strokeWidth={1.6} className="text-fg-muted" />
                          </span>
                        ) : (
                          <span className="text-fg-disabled">–</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && filtered.length > 0 && (
          <div className="flex items-center gap-3 border-t border-line px-4 py-2.5 text-[12.5px] text-fg-muted">
            <span className="tabular">
              {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filtered.length)} of{" "}
              {filtered.length}
            </span>
            <div className="ml-auto flex items-center gap-1">
              <button
                type="button"
                onClick={() => setPage(safePage - 1)}
                disabled={safePage <= 1}
                aria-label="Previous page"
                className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-100 hover:bg-hover hover:text-fg disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronLeft size={16} />
              </button>
              <span className="tabular px-1">
                {safePage} / {pages}
              </span>
              <button
                type="button"
                onClick={() => setPage(safePage + 1)}
                disabled={safePage >= pages}
                aria-label="Next page"
                className="flex h-7 w-7 items-center justify-center rounded-lg transition-colors duration-100 hover:bg-hover hover:text-fg disabled:opacity-40 disabled:hover:bg-transparent"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {creating && (
        <CreateTaskPanel
          userName={userName}
          role={role}
          nextKey={nextKey}
          onClose={() => setCreating(false)}
          onCreate={(t) => {
            setTasks((list) => [t, ...list]);
            setCreating(false);
            setTab("all");
            resetPage();
          }}
        />
      )}

      {openTask && (
        <TaskModal
          task={openTask}
          actor={actor}
          onClose={() => setOpenId(null)}
          onChange={updateTask}
        />
      )}
    </div>
  );
}