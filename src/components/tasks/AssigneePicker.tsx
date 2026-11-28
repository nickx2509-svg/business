"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { Avatar } from "../team/teamUi";
import { taskApi, type Candidate } from "../../hook/useTask";

type Props = {
  value: { id: string; name: string } | null;
  onChange: (p: { id: string; name: string }) => void;
  disabled?: boolean;
  note?: string;
  allowedIds?: string[];
};

export default function AssigneePicker({ value, onChange, disabled, note,allowedIds }: Props) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [people, setPeople] = useState<Candidate[]>([]);
  const [suggested, setSuggested] = useState(true);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const box = useRef<HTMLDivElement>(null);

  /* Fetch suggestions when opened, and results as you type (waits 180 ms, ignores old answers) */
  useEffect(() => {
    if (!open) return;
    let stale = false;
    setLoading(true);
    const t = setTimeout(() => {
      taskApi.assignees(q)
        .then((r) => { if (!stale) { setPeople(r.people); setSuggested(r.suggested); setActive(0); } })
        .catch(() => !stale && setPeople([]))
        .finally(() => !stale && setLoading(false));
    }, q ? 180 : 0);
    return () => { stale = true; clearTimeout(t); };
  }, [q, open]);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => box.current && !box.current.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [open]);

  const pick = (p: Candidate) => { onChange({ id: p.id, name: p.name }); setOpen(false); setQ(""); };

  const key = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((i) => Math.min(i + 1, people.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && people[active]) { e.preventDefault(); pick(people[active]); }
    else if (e.key === "Escape") { e.stopPropagation(); setOpen(false); }
  };
  const pool = allowedIds ? people.filter((p) => allowedIds.includes(p.id)) : people;

  return (
    <div ref={box} className="relative">
      <button type="button" disabled={disabled} onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open}
        className="flex h-12 w-full items-center gap-3 rounded-lg border border-line-strong bg-surface px-3.5 text-left text-[16px] text-fg transition-colors duration-100 hover:border-fg-muted disabled:cursor-not-allowed disabled:opacity-70">
        {value ? <><Avatar name={value.name} size={28} /><span className="min-w-0 flex-1 truncate">{value.name}</span></> : <span className="flex-1 text-fg-disabled">Choose a person</span>}
        {!disabled && <ChevronDown size={17} strokeWidth={1.7} className="text-fg-muted" />}
      </button>
      {note && <p className="mt-1.5 text-[14px] text-fg-muted">{note}</p>}

      {open && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-xl border border-line bg-raised shadow-pop">
          <div className="relative border-b border-line">
            <Search size={17} strokeWidth={1.6} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg-muted" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={key} placeholder="Search by name or position"
              role="combobox" aria-expanded="true" aria-controls="assignee-list" aria-label="Search people"
              className="h-12 w-full bg-transparent pl-11 pr-4 text-[16px] text-fg outline-none placeholder:text-fg-disabled" />
          </div>
          <p className="px-4 pb-1 pt-3 text-[13px] text-fg-muted">{loading ? "Searching…" : suggested ? "Suggested: least busy first" : `${people.length} found`}</p>
          <ul id="assignee-list" role="listbox" className="max-h-72 overflow-y-auto p-1.5">
            {people.length === 0 && !loading && <li className="px-3 py-6 text-center text-[15px] text-fg-muted">Nobody matches.</li>}
            {people.map((p, i) => (
              <li key={p.id} role="option" aria-selected={i === active}>
                <button type="button" onClick={() => pick(p)} onMouseEnter={() => setActive(i)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left ${i === active ? "bg-hover" : ""}`}>
                  <Avatar name={p.name} size={34} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[16px] text-fg">{p.isYou ? `${p.name} (you)` : p.name}</span>
                    <span className="block truncate text-[14px] text-fg-muted">{p.jobTitle || "No position"}</span>
                  </span>
                  <span className={`text-[14px] ${p.open === 0 ? "text-olive" : "text-fg-muted"}`}>{p.open === 0 ? "Free" : `${p.open} open`}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}