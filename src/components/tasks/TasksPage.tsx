"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Check, ChevronDown, ChevronLeft, ChevronRight, Pin, Plus, Search } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import CreateTaskModal from "./CreateTaskModal";
import { Mark, PriorityMark, ProofMark, HL, shortDate } from "./taskMarks";
import { Avatar } from "../team/teamUi";
import { taskApi, useTaskList, type Status, type Priority } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";

const TAB_LABEL: Record<string, string> = { all: "All", mine: "Mine", review: "To approve", overdue: "Overdue", done: "Done" };
const STATUS_OPTS: { v: string; l: string }[] = [{ v: "", l: "Any status" }, { v: "QUEUED", l: "Queued" }, { v: "COMMITTED", l: "Planned" }, { v: "IN_FOCUS", l: "In progress" }, { v: "PROOF_REQUIRED", l: "Evidence due" }, { v: "AWAITING_VERIFICATION", l: "Pending approval" }, { v: "REJECTED", l: "Rework" }, { v: "VERIFIED", l: "Approved" }, { v: "CLOSED", l: "Closed" }];
const PRIORITY_OPTS = [{ v: "", l: "Any priority" }, { v: "URGENT", l: "Urgent" }, { v: "HIGH", l: "High" }, { v: "MEDIUM", l: "Medium" }, { v: "LOW", l: "Low" }];
const SORT_OPTS = [{ v: "due", l: "Do first, then due date" }, { v: "priority", l: "Priority" }, { v: "newest", l: "Newest" }, { v: "title", l: "Title A to Z" }];
const COLS = "grid-cols-[minmax(280px,1fr)_80px_150px_90px_90px_110px_110px]";

function Pick({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { v: string; l: string }[] }) {
  const dd = useDropdown();
  const cur = options.find((o) => o.v === value) ?? options[0];
  return (
    <div ref={dd.ref} className="relative">
      <button type="button" aria-label={label} aria-haspopup="menu" aria-expanded={dd.open} onClick={() => dd.setOpen((v) => !v)}
        className={`flex h-10 items-center gap-2 rounded-lg px-3.5 text-[14px] font-medium transition-colors hover:bg-[#303030] ${value ? "text-fg" : "text-[#7F7A69]"} ${dd.open ? "bg-[#303030]" : ""}`}>
        {cur.l}<ChevronDown size={16} />
      </button>
      {dd.open && (
        <div role="menu" className={`absolute left-0 top-full z-40 mt-2 min-w-[220px] ${MENU_PANEL}`}>
          {options.map((o) => (
            <button key={o.v} type="button" role="menuitemradio" aria-checked={o.v === value} onClick={() => { onChange(o.v); dd.setOpen(false); }} className={MENU_ITEM}>
              <span className="flex-1">{o.l}</span>{o.v === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default function TasksPage({ slug, meName }: { slug: string; meName: string }) {
  const router = useRouter();
  const params = useSearchParams();
  const f = params.get("filter");
  const [tab, setTab] = useState(f === "review" ? "review" : f === "overdue" ? "overdue" : f === "verified" ? "done" : "all");
  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");
  const [sort, setSort] = useState("due");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(params.get("new") === "1");
  const [toast, setToast] = useState<string | null>(null);
  const first = useRef(true);

  /* old links like ?task=<id> open the new detail page */
  useEffect(() => { const t = params.get("task"); if (t) router.replace(`/${slug}/tasks/${t}`); }, [params, router, slug]);
  useEffect(() => { if (first.current) { first.current = false; return; } const t = setTimeout(() => { setQ(text.trim()); setPage(1); }, 250); return () => clearTimeout(t); }, [text]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const list = useTaskList({ tab, q, status, priority, sort, page });
  const d = list.data;
  const reset = <T,>(set: (v: T) => void) => (v: T) => { set(v); setPage(1); };

  const pin = async (id: string, on: boolean) => {
    try { await taskApi.setFirst(id, on); list.reload(); } catch (e) { setToast(toFailure(e).message); }
  };

  if (!d && list.loading) return <div className="page-width px-5 pt-2 md:px-8" aria-busy="true"><div className="mb-8 h-12 w-48 animate-pulse rounded bg-active" />{Array.from({ length: 7 }).map((_, i) => <div key={i} className="mb-px h-14 animate-pulse bg-active/60" />)}</div>;
  if (!d) return <div className="page-width px-5 pt-6 md:px-8"><div className="rounded-xl border border-line px-4 py-16 text-center"><p className="text-[16px] text-fg">Could not load tasks</p><p className="mt-1 text-[14px] text-[#7F7A69]">{list.error}</p><button type="button" onClick={list.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const pages = Math.max(1, Math.ceil(d.total / d.pageSize));
  const filtered = !!(q || status || priority);
  const sub = d.meRole === "ADMIN" ? "All work across the company." : d.meRole === "MANAGER" ? "Your team’s work and what you assigned." : "Work assigned to you.";
  const now = Date.now();

  return (
    <div className="page-width page-pad px-5 pb-20 pt-3 md:px-8">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-[24px] font-semibold tracking-tight text-fg">Tasks</h1><p className="mt-1 text-[14.5px] text-[#7F7A69]">{sub}</p></div>
        <button type="button" onClick={() => setCreating(true)} className="btn-solid"><Plus size={18} /> New task</button>
      </div>

      <div className="mb-5 flex flex-wrap items-center gap-3">
        <SlidingTabs label="Task views" value={tab} onChange={(t) => reset(setTab)(t)} items={d.tabs.map((t) => ({ id: t, label: TAB_LABEL[t], count: d.counts[t] ?? 0 }))} />
        <div className="relative w-full sm:ml-2 sm:w-72">
          <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#7F7A69]" />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Search tasks" aria-label="Search tasks" className="h-10 w-full rounded-lg bg-[var(--tab-bg)] pl-10 pr-3 text-[14px] text-fg outline-none" />
        </div>
        <Pick label="Status" value={status} onChange={reset(setStatus)} options={STATUS_OPTS} />
        <Pick label="Priority" value={priority} onChange={reset(setPriority)} options={PRIORITY_OPTS} />
        <div className="sm:ml-auto"><Pick label="Sort" value={sort} onChange={reset(setSort)} options={SORT_OPTS} /></div>
      </div>

      <div className={`overflow-x-auto transition-opacity ${list.loading ? "opacity-60" : ""}`}>
        <div className="min-w-[1020px]">
          <div role="row" className={`grid ${COLS} items-center gap-x-5 border-b border-line px-4 py-3 text-[12.5px] font-medium text-[#7F7A69]`}>
            <span>Work</span><span>Proof</span><span>Status</span><span>Start</span><span>Due</span><span>Priority</span><span className="text-right">Do first</span>
          </div>

          {d.tasks.length === 0 ? (
            <div className="px-4 py-20 text-center"><p className="text-[16px] text-fg">{filtered ? "No tasks match" : tab === "done" ? "Nothing finished yet" : "Nothing here"}</p><p className="mt-1 text-[14px] text-[#7F7A69]">{filtered ? "Try a different search or filter." : "Create a task to get started."}</p></div>
          ) : (
            <ul>
              {d.tasks.map((t) => {
                const mine = t.assignee.id === d.meId;
                const done = t.status === "VERIFIED" || t.status === "CLOSED";
                return (
                  <li key={t.id} role="row" onClick={() => router.push(`/${slug}/tasks/${t.id}`)}
                    className={`grid ${COLS} cursor-pointer items-center gap-x-5 border-b border-line px-4 py-3.5 transition-colors hover:bg-hover`}>
                    <span className="min-w-0">
                      <span className="flex items-baseline gap-2.5"><span className="font-mono text-[12px] text-[#7F7A69]">{t.key}</span><span className="truncate text-[14.5px] font-medium text-fg">{t.title}</span></span>
                      <span className="mt-1 flex items-center gap-2 text-[13px] text-[#7F7A69]"><Avatar name={t.assignee.name} size={18} />{mine ? "You" : t.assignee.name}</span>
                    </span>
                    <span><ProofMark required={t.proofRequired} /></span>
                    <span><Mark status={t.status as Status} /></span>
                    <span className="text-[13.5px] text-[#7F7A69]">{shortDate(t.startAt)}</span>
                    <span className="text-[13.5px]" style={t.overdue ? { color: HL.rose } : undefined}>{shortDate(t.dueAt)}</span>
                    <span><PriorityMark p={t.priority as Priority} /></span>
                    <span className="flex justify-end" onClick={(e) => e.stopPropagation()}>
                      {mine && !done ? (
                        <button type="button" onClick={() => pin(t.id, !t.doFirst)} aria-pressed={t.doFirst}
                          className={`flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-medium transition-colors ${t.doFirst ? "text-fg" : "text-[#7F7A69] hover:bg-[#303030] hover:text-fg"}`} style={t.doFirst ? { background: "rgba(112,184,254,.16)" } : undefined}>
                          <Pin size={15} fill={t.doFirst ? HL.blue : "none"} style={t.doFirst ? { color: HL.blue } : undefined} />{t.doFirst ? "First" : "Do first"}
                        </button>
                      ) : <span className="text-[#5A5D61]">—</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {d.total > d.pageSize && (
        <div className="flex items-center gap-3 py-5 text-[13.5px] text-[#7F7A69]">
          <span>{(page - 1) * d.pageSize + 1} to {Math.min(page * d.pageSize, d.total)} of {d.total}</span>
          <span className="ml-auto flex items-center gap-1">
            <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#303030] disabled:opacity-40"><ChevronLeft size={18} /></button>
            <span className="px-2">{page} / {pages}</span>
            <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-[#303030] disabled:opacity-40"><ChevronRight size={18} /></button>
          </span>
        </div>
      )}
      <span className="hidden">{now}</span>

      {creating && <CreateTaskModal role={d.meRole} meId={d.meId} meName={meName} onClose={() => setCreating(false)} onCreated={(id) => { setCreating(false); router.push(`/${slug}/tasks/${id}`); }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}