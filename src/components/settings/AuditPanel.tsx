"use client";

import { useCallback, useEffect, useState } from "react";
import { Download } from "lucide-react";
import Dropdown from "../ui/Dropdown";
import { get, toFailure } from "../../lib/api/api-client";

type Item = { id: string; actor: string; label: string; group: string; summary: string; at: string };
type Page = { groups: string[]; items: Item[]; nextCursor: string | null };
const MUTED = "text-[#7F7A69]";
const csv = (v: string) => `"${v.replace(/"/g, '""').replace(/^[=+\-@]/, "'$&")}"`; // formulas are neutralised

export default function AuditPanel() {
  const [group, setGroup] = useState("");
  const [days, setDays] = useState("30");
  const [items, setItems] = useState<Item[]>([]);
  const [groups, setGroups] = useState<string[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async (cursor?: string | null) => {
    setLoading(true);
    try {
      const p = new URLSearchParams({ group, days }); if (cursor) p.set("cursor", cursor);
      const r = await get<Page>(`/api/audit?${p}`);
      setItems((l) => (cursor ? [...l, ...r.items] : r.items)); setNext(r.nextCursor); setGroups(r.groups); setErr(null);
    } catch (e) { setErr(toFailure(e).message); } finally { setLoading(false); }
  }, [group, days]);
  useEffect(() => { load(); }, [load]);

  const exportCsv = () => {
    const body = items.map((i) => [new Date(i.at).toISOString(), i.actor, i.label, i.summary].map(csv).join(","));
    const url = URL.createObjectURL(new Blob([["Time,Person,Action,Details", ...body].join("\n")], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a"); a.href = url; a.download = "audit-log.csv"; a.click(); URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <Dropdown label="Area" value={group} onChange={setGroup} options={[{ v: "", l: "All areas" }, ...groups.map((g) => ({ v: g, l: g }))]} />
        <Dropdown label="Period" value={days} onChange={setDays} options={[{ v: "1", l: "Last 24 hours" }, { v: "7", l: "Last 7 days" }, { v: "30", l: "Last 30 days" }, { v: "90", l: "Last 90 days" }, { v: "0", l: "All time" }]} />
        <button type="button" onClick={exportCsv} disabled={!items.length} className="btn-quiet sm:ml-auto"><Download size={16} /> Export loaded rows</button>
      </div>
      {err ? <p className="py-10 text-[14.5px] text-[#DE6E78]">{err}</p> : items.length === 0 && !loading ? <p className={`py-16 text-center text-[14.5px] ${MUTED}`}>No activity recorded for these filters.</p> : (
        <ul className="divide-y divide-line border-y border-line">
          {items.map((i) => (
            <li key={i.id} className="grid gap-x-6 gap-y-1 py-4 md:grid-cols-[170px_minmax(0,1fr)_150px]">
              <span className={`text-[13.5px] ${MUTED}`} suppressHydrationWarning>{new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(i.at))}</span>
              <span className="min-w-0 text-[14.5px] text-fg"><span className="font-medium">{i.label}</span><span className={`block truncate ${MUTED}`}>{i.summary}</span></span>
              <span className="text-[14px] text-fg">{i.actor}</span>
            </li>
          ))}
        </ul>
      )}
      {next && <div className="pt-6 text-center"><button type="button" disabled={loading} onClick={() => load(next)} className="btn-quiet">{loading ? "Loading…" : "Load older"}</button></div>}
    </div>
  );
}