"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { CornerDownLeft, Search, X } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import { get, toFailure } from "../../lib/api/api-client";

type Hit = { id: string; type: string; title: string; sub: string; path: string };
type RowItem = Hit & { group: string };

const TABS = [
  { id: "all", label: "All" },
  { id: "task", label: "Tasks" },
  { id: "person", label: "People" },
  { id: "team", label: "Teams" },
  { id: "department", label: "Departments" },
  { id: "project", label: "Projects" },
  { id: "chat", label: "Chats" },
];

const LABEL: Record<string, string> = {
  task: "Tasks",
  person: "People",
  team: "Teams",
  department: "Departments",
  project: "Projects",
  chat: "Chats",
  action: "Actions",
};

const MUTED = "text-[#7F7A69]";
const ACTIONS = [
  { title: "New task", path: "/tasks?new=1" },
  { title: "Open Assistant", path: "/assistant" },
  { title: "Go to Messenger", path: "/messenger" },
  { title: "View reports", path: "/reports" },
];
const KEY = "argus-recent-search";

export default function SearchModal({ slug, onClose }: { slug: string; onClose: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState<Hit[]>([]);
  const run = useRef(0);
  const list = useRef<HTMLUListElement>(null);

  useEffect(() => {
    try {
      setRecent(JSON.parse(localStorage.getItem(KEY) || "[]"));
    } catch {
      /* none */
    }
  }, []);

  useEffect(() => {
    if (!q.trim() && tab === "all") {
      setHits([]);
      setErr(null);
      return;
    }
    const id = ++run.current;
    setLoading(true);
    const t = setTimeout(() => {
      get<{ hits: Hit[] }>(`/api/search?q=${encodeURIComponent(q)}&type=${tab}`)
        .then((r) => {
          if (id === run.current) {
            setHits(r.hits);
            setErr(null);
            setActive(0);
          }
        })
        .catch((e) => id === run.current && setErr(toFailure(e).message))
        .finally(() => id === run.current && setLoading(false));
    }, 160);
    return () => clearTimeout(t);
  }, [q, tab]);

  const showing = !q.trim() && tab === "all";

  const rows = useMemo<RowItem[]>(() => {
    if (showing) {
      const recentMapped: RowItem[] = recent.map((h) => ({ ...h, group: "Recent" }));
      const actionMapped: RowItem[] = ACTIONS.map((a) => ({
        id: a.path,
        type: "action",
        title: a.title,
        sub: "",
        path: a.path,
        group: "Actions",
      }));
      return recentMapped.concat(actionMapped);
    }
    return hits.map((h) => ({ ...h, group: LABEL[h.type] ?? "Results" }));
  }, [showing, recent, hits]);

  const go = (r: RowItem) => {
    if (r.type !== "action") {
      try {
        localStorage.setItem(KEY, JSON.stringify([r, ...recent.filter((x) => x.id !== r.id)].slice(0, 5)));
      } catch {
        /* ignore */
      }
    }
    onClose();
    router.push(`/${slug}${r.path}`);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") return onClose();
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setActive((i) => Math.min(i + 1, rows.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setActive((i) => Math.max(i - 1, 0));
      } else if (e.key === "Enter" && rows[active]) {
        e.preventDefault();
        go(rows[active]);
      } else if (e.key === "ArrowRight" || (e.key === "Tab" && !e.shiftKey)) {
        e.preventDefault();
        setTab((t) => TABS[(TABS.findIndex((x) => x.id === t) + 1) % TABS.length].id);
      } else if (e.key === "ArrowLeft" || (e.key === "Tab" && e.shiftKey)) {
        e.preventDefault();
        setTab((t) => TABS[(TABS.findIndex((x) => x.id === t) - 1 + TABS.length) % TABS.length].id);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [rows, active, slug]); // Added necessary dependencies

  useEffect(() => {
    list.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  let last = "";
  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center p-4 pt-[10vh]">
      <div className="absolute inset-0 bg-black/55" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        className="relative flex max-h-[72vh] w-full max-w-[680px] flex-col overflow-hidden rounded-2xl bg-[#262626] shadow-pop"
      >
        <div className="flex items-center gap-3 px-5 pt-4">
          <Search size={20} className={MUTED} />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search tasks, people, teams and more"
            aria-label="Search"
            className="h-11 flex-1 bg-transparent text-[18px] text-fg outline-none placeholder:text-[#7F7A69]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}
          >
            <X size={19} />
          </button>
        </div>
        <div className="overflow-x-auto px-4 py-3">
          <SlidingTabs label="Search type" value={tab} onChange={setTab} items={TABS} />
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto border-t border-line px-2 py-2">
          {err ? (
            <p className="px-4 py-10 text-center text-[14.5px] text-[#DE6E78]">{err}</p>
          ) : rows.length === 0 ? (
            <p className={`px-4 py-12 text-center text-[14.5px] ${MUTED}`}>
              {loading ? "Searching…" : showing ? "Start typing to search." : "Nothing found."}
            </p>
          ) : (
            <ul ref={list}>
              {rows.map((r, i) => {
                const head = r.group !== last;
                last = r.group;
                return (
                  <li key={`${r.type}-${r.id}`}>
                    {head && <p className={`px-3 pb-1 pt-3 text-[12.5px] font-medium ${MUTED}`}>{r.group}</p>}
                    <button
                      type="button"
                      data-i={i}
                      onMouseEnter={() => setActive(i)}
                      onClick={() => go(r)}
                      className={`flex w-full items-center gap-4 rounded-lg px-3 py-2.5 text-left transition-colors ${
                        i === active ? "bg-[#303030]" : ""
                      }`}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[15px] text-fg">{r.title}</span>
                        {r.sub && <span className={`block truncate text-[13px] ${MUTED}`}>{r.sub}</span>}
                      </span>
                      {i === active && <CornerDownLeft size={15} className={MUTED} />}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className={`flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-line px-5 py-3 text-[12.5px] ${MUTED}`}>
          <span>
            <kbd>↑</kbd> <kbd>↓</kbd> move
          </span>
          <span>
            <kbd>Enter</kbd> open
          </span>
          <span>
            <kbd>←</kbd> <kbd>→</kbd> change type
          </span>
          <span className="ml-auto">
            <kbd>Esc</kbd> close
          </span>
        </div>
      </div>
    </div>
  );
}