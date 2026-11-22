"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Building2,
  Check,
  CheckSquare,
  ChevronDown,
  Columns3,
  Contact,
  Download,
  FileDown,
  FileSpreadsheet,
  FileText,
  FolderKanban,
  History,
  Table2,
  Users,
} from "lucide-react";
import { useDropdown } from "../layout/useDropdown";
import { MENU_DIVIDER, MENU_ITEM, MENU_LABEL, MENU_MUTED, MENU_PANEL } from "../layout/menuStyles";
import {
  RANGES,
  REPORTS,
  buildReport,
  defaultScope,
  exportReport,
  scopeOptions,
  type Format,
  type Range,
  type ReportType,
} from "./reportsEngine";

const ICONS: Record<ReportType, typeof CheckSquare> = {
  tasks: CheckSquare,
  people: Contact,
  teams: Users,
  departments: Building2,
  projects: FolderKanban,
  work: History,
};

const FORMAT_LABEL: Record<Format, string> = { excel: "Excel", pdf: "PDF", word: "Word", csv: "CSV" };
const PREVIEW_ROWS = 25;

type Entry = { id: string; name: string; fmt: Format; rows: number; at: string };
type Props = { slug: string; userName: string; userEmail: string; role: string | null | undefined };

function Switch({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ${on ? "bg-fg" : "bg-active"}`}>
      <span className={`absolute top-0.5 h-4 w-4 rounded-full transition-all duration-150 ${on ? "left-[18px] bg-app" : "left-0.5 bg-fg-muted"}`} />
    </span>
  );
}

export default function ReportsView({ slug, userName, userEmail, role }: Props) {
  const isEmployee = role === "EMPLOYEE";
  const ctx = useMemo(() => ({ userName, userEmail, role }), [userName, userEmail, role]);
  const types = REPORTS.filter((r) => !isEmployee || r.employee);

  const [type, setType] = useState<ReportType>("tasks");
  const [scope, setScope] = useState("all");
  const [range, setRange] = useState<Range>("all");
  const [hidden, setHidden] = useState<string[]>([]);
  const [summary, setSummary] = useState(true);
  const [landscape, setLandscape] = useState(true);
  const [history, setHistory] = useState<Entry[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [stamp, setStamp] = useState("");

  const colsMenu = useDropdown();
  const exportMenu = useDropdown();

  useEffect(() => setStamp(new Date().toLocaleString()), []);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const options = useMemo(() => scopeOptions(type, ctx), [type, ctx]);
  const groups = useMemo(() => {
    const map = new Map<string, typeof options>();
    options.forEach((o) => {
      const g = o.group ?? "";
      map.set(g, [...(map.get(g) ?? []), o]);
    });
    return Array.from(map.entries());
  }, [options]);

  const doc = useMemo(() => buildReport(type, scope, range, ctx), [type, scope, range, ctx]);
  const cols = doc.columns.filter((c) => !hidden.includes(c.key));

  const pickType = (t: ReportType) => {
    setType(t);
    setScope(defaultScope(t, ctx));
    setHidden([]);
  };
  const pickScope = (s: string) => {
    setScope(s);
    setHidden([]);
  };
  const toggleCol = (key: string) =>
    setHidden((h) => (h.includes(key) ? h.filter((x) => x !== key) : cols.length > 1 ? [...h, key] : h));

  const run = (fmt: Format) => {
    exportMenu.setOpen(false);
    if (doc.rows.length === 0) return setToast("There is nothing to export for this choice.");
    const date = new Date().toISOString().slice(0, 10);
    const fileBase = `${slug}-${type}-${date}`.replace(/[^a-zA-Z0-9-_]/g, "-");
    const ok = exportReport(fmt, doc, cols, {
      summary,
      landscape,
      workspace: slug,
      by: userName,
      at: new Date().toLocaleString(),
      fileBase,
    });
    if (!ok) return setToast("Allow pop-ups for this site to export a PDF.");
    setHistory((h) => [{ id: `${Date.now()}`, name: doc.title, fmt, rows: doc.rows.length, at: new Date().toLocaleTimeString() }, ...h].slice(0, 8));
    setToast(fmt === "pdf" ? "Choose Save as PDF in the print window" : `${FORMAT_LABEL[fmt]} file downloaded`);
  };

  const shown = doc.rows.slice(0, PREVIEW_ROWS);
  const selectCls =
    "h-8 max-w-[260px] rounded-lg border border-line-strong bg-surface px-2.5 text-[13px] text-fg outline-none focus:border-fg-muted";

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-5">
        <h1 className="text-[22px] font-semibold tracking-tight text-fg">Reports</h1>
        <p className="mt-0.5 text-[13px] text-fg-muted">
          {isEmployee ? "Export your own work." : "Build a report, check the preview, then export it."}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[272px_minmax(0,1fr)]">
        {/* ---------- Left: report types and recent exports ---------- */}
        <aside className="space-y-6 lg:self-start">
          <nav aria-label="Report types">
            <p className="mb-2 px-1 text-[12px] text-fg-muted">Report</p>
            <ul className="space-y-1">
              {types.map((r) => {
                const Icon = ICONS[r.id];
                const active = type === r.id;
                return (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => pickType(r.id)}
                      aria-current={active ? "true" : undefined}
                      className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors duration-100 ${
                        active ? "border-line-strong bg-active" : "border-transparent hover:bg-hover"
                      }`}
                    >
                      <Icon size={16} strokeWidth={1.6} className={`mt-0.5 shrink-0 ${active ? "text-fg" : "text-fg-muted"}`} />
                      <span className="min-w-0">
                        <span className="block text-[13.5px] font-medium text-fg">{r.label}</span>
                        <span className="block text-[12px] text-fg-muted">{r.desc}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <section>
            <p className="mb-2 px-1 text-[12px] text-fg-muted">Recent exports (this session)</p>
            {history.length === 0 ? (
              <p className="rounded-xl border border-dashed border-line px-3 py-5 text-center text-[12.5px] text-fg-muted">
                Files you export appear here.
              </p>
            ) : (
              <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
                {history.map((h) => (
                  <li key={h.id} className="flex items-center gap-2.5 px-3 py-2">
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13px] text-fg">{h.name}</span>
                      <span className="block text-[11.5px] text-fg-muted">
                        {FORMAT_LABEL[h.fmt]} · {h.rows} rows · {h.at}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </aside>

        {/* ---------- Right: builder and preview ---------- */}
        <div className="min-w-0 space-y-4">
          {/* Controls */}
          <div className="rounded-xl border border-line bg-surface p-3">
            <div className="flex flex-wrap items-end gap-x-4 gap-y-3">
              <div>
                <label htmlFor="rp-scope" className="mb-1 block text-[12px] text-fg-muted">
                  {type === "work" ? "Task" : "Scope"}
                </label>
                <select id="rp-scope" value={scope} onChange={(e) => pickScope(e.target.value)} className={selectCls}>
                  {groups.map(([g, list]) =>
                    g ? (
                      <optgroup key={g} label={g}>
                        {list.map((o) => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </optgroup>
                    ) : (
                      list.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))
                    ),
                  )}
                </select>
              </div>

              {type === "tasks" && (
                <div>
                  <span className="mb-1 block text-[12px] text-fg-muted">Due date range</span>
                  <div role="radiogroup" aria-label="Due date range" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
                    {RANGES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        role="radio"
                        aria-checked={range === r.id}
                        onClick={() => setRange(r.id)}
                        className={`h-7 rounded-md px-2.5 text-[12.5px] transition-colors duration-100 ${
                          range === r.id ? "bg-active text-fg" : "text-fg-muted hover:text-fg"
                        }`}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 sm:ml-auto">
                {/* Columns */}
                <div ref={colsMenu.ref} className="relative">
                  <button
                    type="button"
                    onClick={() => colsMenu.setOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={colsMenu.open}
                    className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
                  >
                    <Columns3 size={14} strokeWidth={1.6} /> Columns
                    <span className="tabular text-[12px] text-fg-muted">{cols.length}/{doc.columns.length}</span>
                  </button>
                  {colsMenu.open && (
                    <div role="menu" className={`absolute right-0 top-full z-40 mt-2 max-h-72 w-56 overflow-auto ${MENU_PANEL}`}>
                      <p className={MENU_LABEL}>Columns in the export</p>
                      {doc.columns.map((c) => {
                        const on = !hidden.includes(c.key);
                        return (
                          <button key={c.key} type="button" role="menuitemcheckbox" aria-checked={on} onClick={() => toggleCol(c.key)} className={MENU_ITEM}>
                            <span className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${on ? "border-white bg-white text-[#191919]" : "border-white/25"}`}>
                              {on && <Check size={11} strokeWidth={3} />}
                            </span>
                            <span className="flex-1 truncate text-left">{c.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Export */}
                <div ref={exportMenu.ref} className="relative">
                  <button
                    type="button"
                    onClick={() => exportMenu.setOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={exportMenu.open}
                    className="flex h-8 items-center gap-1.5 rounded-lg bg-fg px-3 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
                  >
                    <Download size={14} strokeWidth={1.9} /> Export <ChevronDown size={13} strokeWidth={2} />
                  </button>
                  {exportMenu.open && (
                    <div role="menu" className={`absolute right-0 top-full z-40 mt-2 w-60 ${MENU_PANEL}`}>
                      <p className={MENU_LABEL}>{doc.rows.length} rows, {cols.length} columns</p>
                      <button type="button" role="menuitem" onClick={() => run("excel")} className={MENU_ITEM}>
                        <FileSpreadsheet size={16} strokeWidth={1.5} className={MENU_MUTED} /> Excel (.xls)
                      </button>
                      <button type="button" role="menuitem" onClick={() => run("pdf")} className={MENU_ITEM}>
                        <FileDown size={16} strokeWidth={1.5} className={MENU_MUTED} /> PDF
                      </button>
                      <button type="button" role="menuitem" onClick={() => run("word")} className={MENU_ITEM}>
                        <FileText size={16} strokeWidth={1.5} className={MENU_MUTED} /> Word (.doc)
                      </button>
                      <div className={MENU_DIVIDER} />
                      <button type="button" role="menuitem" onClick={() => run("csv")} className={MENU_ITEM}>
                        <Table2 size={16} strokeWidth={1.5} className={MENU_MUTED} /> CSV
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-3">
              <button type="button" role="switch" aria-checked={summary} onClick={() => setSummary((v) => !v)} className="flex items-center gap-2.5 text-[13px] text-fg-secondary">
                <Switch on={summary} /> Include summary
              </button>
              <button type="button" role="switch" aria-checked={landscape} onClick={() => setLandscape((v) => !v)} className="flex items-center gap-2.5 text-[13px] text-fg-secondary">
                <Switch on={landscape} /> Landscape (PDF and Word)
              </button>
            </div>
          </div>

          {/* Paper preview */}
          <div className="overflow-hidden rounded-xl border border-line bg-inset p-3 sm:p-5">
            <div className="mx-auto max-w-full overflow-x-auto rounded-md bg-[#FAFAF8] p-5 text-[#161616] sm:p-8">
              <div className="min-w-[560px]">
                <h2 className="text-[19px] font-semibold tracking-tight">{doc.title}</h2>
                <p className="mt-0.5 text-[13px] text-[#555]">{doc.subtitle}</p>
                <p className="mt-1 text-[11.5px] text-[#888]" suppressHydrationWarning>
                  Workspace: {slug} · Generated by {userName}
                  {stamp ? ` · ${stamp}` : ""}
                </p>

                {summary && doc.summary.length > 0 && (
                  <dl className="mt-5 grid grid-cols-2 gap-px overflow-hidden rounded-md border border-[#dcdcd8] bg-[#dcdcd8] sm:grid-cols-3">
                    {doc.summary.map((s) => (
                      <div key={s.label} className="bg-[#FAFAF8] px-3 py-2">
                        <dt className="text-[11px] text-[#777]">{s.label}</dt>
                        <dd className="mt-0.5 text-[15px] font-semibold">{s.value}</dd>
                      </div>
                    ))}
                  </dl>
                )}

                {doc.rows.length === 0 ? (
                  <p className="mt-6 rounded-md border border-dashed border-[#cfcfca] px-4 py-10 text-center text-[13px] text-[#777]">
                    No data for this choice. Try a different scope or date range.
                  </p>
                ) : (
                  <table className="mt-5 w-full border-collapse text-[12.5px]">
                    <thead>
                      <tr className="bg-[#efefec]">
                        {cols.map((c) => (
                          <th key={c.key} scope="col" className={`border border-[#d6d6d2] px-2.5 py-1.5 font-medium ${c.align ? "text-right" : "text-left"}`}>
                            {c.label}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {shown.map((r, i) => (
                        <tr key={i}>
                          {cols.map((c) => (
                            <td key={c.key} className={`border border-[#d6d6d2] px-2.5 py-1.5 align-top ${c.align ? "text-right tabular-nums" : ""}`}>
                              {r[c.key]}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}

                {doc.note && <p className="mt-3 text-[11.5px] text-[#888]">{doc.note}</p>}
              </div>
            </div>
            <p className="mt-3 text-center text-[12px] text-fg-muted">
              {doc.rows.length > PREVIEW_ROWS
                ? `Preview shows ${PREVIEW_ROWS} of ${doc.rows.length} rows. The export includes all of them.`
                : `${doc.rows.length} ${doc.rows.length === 1 ? "row" : "rows"}`}
            </p>
          </div>
        </div>
      </div>

      {toast && (
        <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-2 text-[13px] font-medium text-app">
          {toast}
        </div>
      )}
    </div>
  );
}