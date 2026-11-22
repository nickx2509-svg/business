"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, FileSpreadsheet, FileText, FileType, Table2 } from "lucide-react";
import { reportApi, reportError, type HistoryRow, type Meta, type Preview } from "../../hook/reports/useReports";
import { toFailure } from "../../lib/api/api-client";

const iso = (d: Date) => d.toISOString().slice(0, 10);
const daysAgo = (n: number) => iso(new Date(Date.now() - n * 864e5));
const input = "h-12 w-full rounded-lg border border-line-strong bg-surface px-3.5 text-[16px] text-fg outline-none focus:border-olive";
const label = "mb-2.5 block text-[17px] font-semibold text-fg";
const FORMAT_ICON = { xlsx: FileSpreadsheet, pdf: FileText, docx: FileType, csv: Table2 } as const;
const FORMAT_HINT: Record<string, string> = { xlsx: "Sheets, filters, real dates", pdf: "Print and share", docx: "Edit in Word", csv: "For other tools" };

export default function ReportsPage() {
  const [meta, setMeta] = useState<Meta | null>(null);
  const [loadErr, setLoadErr] = useState<string | null>(null);
  const [type, setType] = useState("");
  const [cols, setCols] = useState<string[]>([]);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [status, setStatus] = useState<string[]>([]);
  const [scope, setScope] = useState("");
  const [title, setTitle] = useState("");
  const [prev, setPrev] = useState<Preview | null>(null);
  const [prevErr, setPrevErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [exporting, setExporting] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const tz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC", []);

  const loadHistory = () => reportApi.history().then((r) => setHistory(r.exports)).catch(() => undefined);
  useEffect(() => {
    reportApi.meta().then((m) => { setMeta(m); setType(m.types[0]?.id ?? ""); }).catch((e) => setLoadErr(toFailure(e).message));
    loadHistory();
  }, []);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const def = meta?.types.find((t) => t.id === type);

  /* a new report type starts from its default columns and clean filters */
  useEffect(() => {
    if (!def) return;
    setCols(def.columns.filter((c) => c.on).map((c) => c.key));
    setStatus([]); setScope(""); setFrom(""); setTo(""); setTitle("");
  }, [def?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  const body = useMemo(() => {
    const [kind, id] = scope.split(":");
    const sc = kind === "team" ? { teamId: id } : kind === "dept" ? { departmentId: id } : kind === "person" ? { personId: id } : undefined;
    return { type, columns: cols, from: from || undefined, to: to || undefined, status, title: title || undefined, tz, scope: sc };
  }, [type, cols, from, to, status, scope, title, tz]);

  /* the preview refreshes itself 350 ms after you stop changing things; old answers are ignored */
  const key = JSON.stringify(body);
  useEffect(() => {
    if (!def || cols.length === 0) { setPrev(null); return; }
    let stale = false;
    setBusy(true);
    const t = setTimeout(() => {
      reportApi.preview(body)
        .then((r) => { if (!stale) { setPrev(r); setPrevErr(null); } })
        .catch((e) => { if (!stale) setPrevErr(toFailure(e).message); })
        .finally(() => { if (!stale) setBusy(false); });
    }, 350);
    return () => { stale = true; clearTimeout(t); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, def?.id]);

  const doExport = async (format: string) => {
    setExporting(format);
    try { const name = await reportApi.download({ ...body, format }); setToast(`Downloaded ${name}`); loadHistory(); }
    catch (e) { setToast(await reportError(e)); }
    finally { setExporting(null); }
  };

  const toggle = (k: string) => setCols((l) => (l.includes(k) ? (l.length > 1 ? l.filter((x) => x !== k) : l) : [...l, k]));
  const move = (k: string, d: -1 | 1) => setCols((l) => { const i = l.indexOf(k), j = i + d; if (j < 0 || j >= l.length) return l; const n = [...l]; [n[i], n[j]] = [n[j], n[i]]; return n; });
  const quick = (n: number | null) => { if (n === null) { setFrom(""); setTo(""); } else { setFrom(daysAgo(n)); setTo(iso(new Date())); } };

  if (loadErr) return <div className="page-width px-5 pt-6 md:px-6"><div className="rounded-2xl border border-dashed border-line px-4 py-16 text-center"><p className="text-[18px] text-fg">Could not load reports</p><p className="mt-1 text-[15px] text-fg-muted">{loadErr}</p></div></div>;
  if (!meta || !def) return <div className="page-width px-5 pt-2 md:px-6" aria-busy="true"><div className="mb-8 h-14 w-56 animate-pulse rounded bg-active" /><div className="grid gap-6 lg:grid-cols-[420px_1fr]"><div className="h-96 animate-pulse rounded-2xl bg-active" /><div className="h-96 animate-pulse rounded-2xl bg-active" /></div></div>;

  const ordered = [...cols.map((k) => def.columns.find((c) => c.key === k)!).filter(Boolean), ...def.columns.filter((c) => !cols.includes(c.key))];
  const sub = meta.meRole === "ADMIN" ? "Reports on the whole company." : meta.meRole === "MANAGER" ? "Reports on your teams and the work you can see." : "Reports on your own tasks.";
  const sc = meta.scope;

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-8">
        <h1 className="text-[32px] font-semibold tracking-tight text-fg">Reports</h1>
        <p className="mt-1 text-[17px] text-fg-muted">{sub}</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[420px_minmax(0,1fr)]">
        {/* ---------------- builder ---------------- */}
        <div className="space-y-9">
          <section>
            <span className={label}>1. What do you want to know?</span>
            <div role="radiogroup" aria-label="Report type" className="space-y-2">
              {meta.types.map((t) => (
                <button key={t.id} type="button" role="radio" aria-checked={type === t.id} onClick={() => setType(t.id)}
                  className={`block w-full rounded-xl border px-5 py-3.5 text-left transition-colors duration-100 ${type === t.id ? "border-olive bg-olive-soft" : "border-line hover:bg-hover"}`}>
                  <span className="block text-[17px] font-medium text-fg">{t.label}</span>
                  <span className="mt-0.5 block text-[15px] text-fg-muted">{t.desc}</span>
                </button>
              ))}
            </div>
          </section>

          {(def.dateLabel || def.scoped || def.statusFilter) && (
            <section className="space-y-6">
              <span className={label}>2. Narrow it down</span>
              {def.dateLabel && (
                <div>
                  <p className="mb-2 text-[15px] text-fg-muted">Filter by {def.dateLabel}</p>
                  <div className="mb-3 flex flex-wrap gap-2">
                    {([["Last 7 days", 7], ["Last 30 days", 30], ["Last 90 days", 90], ["All time", null]] as const).map(([l, n]) => (
                      <button key={l} type="button" onClick={() => quick(n)} className="h-10 rounded-lg border border-line px-4 text-[15px] text-fg-secondary hover:bg-hover hover:text-fg">{l}</button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input type="date" aria-label="From" value={from} onChange={(e) => setFrom(e.target.value)} className={input} />
                    <input type="date" aria-label="To" value={to} onChange={(e) => setTo(e.target.value)} className={input} />
                  </div>
                </div>
              )}
              {def.scoped && (
                <div>
                  <label htmlFor="rp-scope" className="mb-2 block text-[15px] text-fg-muted">Whose work</label>
                  <select id="rp-scope" value={scope} onChange={(e) => setScope(e.target.value)} className={input}>
                    <option value="">{meta.meRole === "ADMIN" ? "The whole company" : "All my teams"}</option>
                    {sc.teams.length > 0 && <optgroup label="Teams">{sc.teams.map((t) => <option key={t.id} value={`team:${t.id}`}>{t.name}</option>)}</optgroup>}
                    {sc.departments.length > 0 && <optgroup label="Departments">{sc.departments.map((d) => <option key={d.id} value={`dept:${d.id}`}>{d.name}</option>)}</optgroup>}
                    {sc.people.length > 0 && <optgroup label="People">{sc.people.map((p) => <option key={p.id} value={`person:${p.id}`}>{p.name}</option>)}</optgroup>}
                  </select>
                </div>
              )}
              {def.statusFilter && (
                <div>
                  <p className="mb-2 text-[15px] text-fg-muted">Status {status.length === 0 && "(all)"}</p>
                  <div className="flex flex-wrap gap-2">
                    {meta.statuses.map((s) => {
                      const on = status.includes(s.id);
                      return <button key={s.id} type="button" aria-pressed={on} onClick={() => setStatus((l) => (on ? l.filter((x) => x !== s.id) : [...l, s.id]))}
                        className={`h-10 rounded-lg border px-4 text-[15px] ${on ? "border-olive bg-olive-soft text-fg" : "border-line text-fg-muted hover:text-fg"}`}>{s.label}</button>;
                    })}
                  </div>
                </div>
              )}
            </section>
          )}

          <section>
            <span className={label}>{def.dateLabel || def.scoped || def.statusFilter ? "3" : "2"}. Choose the columns</span>
            <p className="-mt-1 mb-3 text-[15px] text-fg-muted">Tick what to include. Use the arrows to change the order.</p>
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
              {ordered.map((c) => {
                const on = cols.includes(c.key);
                const i = cols.indexOf(c.key);
                return (
                  <li key={c.key} className="flex items-center gap-3 px-4 py-2.5">
                    <button type="button" role="checkbox" aria-checked={on} aria-label={c.label} onClick={() => toggle(c.key)} className="flex flex-1 items-center gap-3 text-left">
                      <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[13px] font-bold ${on ? "border-olive bg-olive text-app" : "border-line-strong"}`}>{on && "✓"}</span>
                      <span className={`text-[16px] ${on ? "text-fg" : "text-fg-muted"}`}>{c.label}</span>
                    </button>
                    {on && (
                      <span className="flex items-center">
                        <button type="button" disabled={i === 0} onClick={() => move(c.key, -1)} aria-label={`Move ${c.label} up`} className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg disabled:opacity-30"><ArrowUp size={16} /></button>
                        <button type="button" disabled={i === cols.length - 1} onClick={() => move(c.key, 1)} aria-label={`Move ${c.label} down`} className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg disabled:opacity-30"><ArrowDown size={16} /></button>
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>

          <section>
            <label htmlFor="rp-title" className={label}>Report title <span className="text-[15px] font-normal text-fg-muted">(optional)</span></label>
            <input id="rp-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder={`${def.label} report`} className={input} />
          </section>
        </div>

        {/* ---------------- preview and export ---------------- */}
        <div className="min-w-0 space-y-8">
          <div className="rounded-2xl border border-line bg-surface">
            <div className="border-b border-line px-7 py-6">
              <h2 className="text-[24px] font-semibold tracking-tight text-fg">{prev?.title ?? `${def.label} report`}</h2>
              <div className="mt-2 space-y-0.5">{(prev?.lines ?? []).map((l, i) => <p key={i} className="text-[15px] text-fg-muted">{l}</p>)}</div>
            </div>

            <div className={`overflow-x-auto transition-opacity ${busy ? "opacity-60" : ""}`}>
              {prevErr ? <p className="px-7 py-12 text-center text-[16px] text-clay">{prevErr}</p>
                : !prev ? <p className="px-7 py-12 text-center text-[16px] text-fg-muted">Choose at least one column.</p>
                : prev.rows.length === 0 ? <p className="px-7 py-14 text-center text-[17px] text-fg-muted">No rows match these filters.</p>
                : (
                  <table className="w-full min-w-[640px] border-collapse text-[15px]">
                    <thead><tr className="bg-sand">{prev.columns.map((c) => <th key={c.key} scope="col" className={`whitespace-nowrap px-5 py-3 text-[14px] font-semibold text-fg ${c.type === "number" ? "text-right" : "text-left"}`}>{c.label}</th>)}</tr></thead>
                    <tbody>{prev.rows.map((r, i) => <tr key={i} className="border-t border-line">{r.map((v, j) => <td key={j} className={`max-w-[280px] truncate px-5 py-3 text-fg ${prev.columns[j].type === "number" ? "tabular text-right" : ""}`}>{v}</td>)}</tr>)}</tbody>
                  </table>
                )}
            </div>
            {prev && (
              <p className="border-t border-line px-7 py-4 text-[15px] text-fg-muted">
                Showing {prev.shown} of {prev.total} {prev.total === 1 ? "row" : "rows"}.
                {prev.tooBig && <span className="ml-1 text-clay">That is more than the {meta.maxRows} a file can hold. Narrow the dates or the scope to export.</span>}
              </p>
            )}
          </div>

          <section>
            <h3 className="mb-3 text-[19px] font-semibold text-fg">Download</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {meta.formats.map((f) => {
                const Icon = FORMAT_ICON[f.id as keyof typeof FORMAT_ICON] ?? FileText;
                return (
                  <button key={f.id} type="button" disabled={!!exporting || !prev || prev.tooBig || prev.total === 0} onClick={() => doExport(f.id)}
                    className="flex items-center gap-4 rounded-xl border border-line px-5 py-4 text-left transition-colors duration-100 hover:border-olive hover:bg-olive-soft disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line disabled:hover:bg-transparent">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-sand text-olive"><Icon size={24} strokeWidth={1.5} /></span>
                    <span><span className="block text-[17px] font-medium text-fg">{exporting === f.id ? "Preparing…" : f.label}</span><span className="block text-[15px] text-fg-muted">{FORMAT_HINT[f.id]}</span></span>
                  </button>
                );
              })}
            </div>
          </section>

          <section>
            <h3 className="mb-3 text-[19px] font-semibold text-fg">{meta.meRole === "ADMIN" ? "Recent exports by everyone" : "Your recent exports"}</h3>
            {history.length === 0 ? <p className="rounded-xl border border-dashed border-line px-5 py-8 text-center text-[16px] text-fg-muted">Nothing exported yet.</p> : (
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                {history.map((h) => (
                  <li key={h.id} className="flex flex-wrap items-center gap-x-5 gap-y-1 px-5 py-3.5">
                    <span className="min-w-0 flex-1 text-[16px] text-fg"><span className="capitalize">{h.type}</span> <span className="text-fg-muted">· {h.format.toUpperCase()} · {h.rows} rows</span></span>
                    <span className="text-[15px] text-fg-muted" suppressHydrationWarning>{h.by} · {new Date(h.at).toLocaleString(undefined, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-lg bg-fg px-5 py-3 text-[16px] font-medium text-app">{toast}</div>}
    </div>
  );
}