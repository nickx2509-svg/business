"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Plus } from "lucide-react";
import { DepartmentFormModal } from "./DepartmentModals";
import { HL } from "../tasks/taskMarks";
import type { Department, Person } from "../team/teamData";
import { deptApi, useDepartments } from "../../hook/departments/useDepartments";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";
export const TONES = [HL.blue, HL.amber, HL.gray, HL.rose];

export default function DepartmentsPage({ slug }: { slug: string }) {
  const router = useRouter();
  const list = useDepartments();
  const [hover, setHover] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const d = list.data;
  if (list.loading) return <div className="page-width px-5 pt-2 md:px-8" aria-busy="true"><div className="mb-8 h-12 w-48 animate-pulse rounded bg-active" /><div className="mb-10 h-3 animate-pulse rounded-full bg-active" />{Array.from({ length: 5 }).map((_, i) => <div key={i} className="mb-px h-16 animate-pulse bg-active/60" />)}</div>;
  if (list.error || !d) return <div className="page-width px-5 pt-6 md:px-8"><div className="py-16 text-center"><p className="text-[16px] text-fg">Could not load departments</p><p className={`mt-1 text-[14px] ${MUTED}`}>{list.error}</p><button type="button" onClick={list.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const staff = d.meRole !== "EMPLOYEE";
  const rows = [...d.departments].sort((a, b) => b.people - a.people || a.name.localeCompare(b.name));
  const tone = (id: string) => TONES[rows.findIndex((r) => r.id === id) % TONES.length];
  const total = rows.reduce((n, r) => n + r.people, 0) || 1;
  const unassigned = d.people.filter((p) => !p.departmentId).length;
  const headless = rows.filter((r) => !r.headId).length;
  const asPeople = d.people.map((p) => ({ id: p.id, name: p.name, role: p.role })) as unknown as Person[];

  return (
    <div className="page-width page-pad px-5 pb-24 pt-3 md:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-fg">Departments</h1>
          <p className={`mt-1.5 text-[14.5px] ${MUTED}`}>{rows.length} {rows.length === 1 ? "department" : "departments"}{staff && <> · {d.people.length} people</>}{headless > 0 && <> · <span style={{ color: HL.amber }}>{headless} without a head</span></>}</p>
        </div>
        {d.canCreate && <button type="button" onClick={() => setCreating(true)} className="btn-solid btn-rect"><Plus size={18} /> New department</button>}
      </div>

      {rows.length === 0 ? (
        <div className="py-24 text-center"><p className="text-[16px] text-fg">No departments yet</p><p className={`mt-1 text-[14px] ${MUTED}`}>Departments group your teams and people.</p></div>
      ) : (
        <>
          <div className="mb-10" aria-hidden="true">
            <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
              {rows.map((r) => <span key={r.id} className="transition-all duration-300" style={{ width: `${(r.people / total) * 100}%`, minWidth: r.people ? 6 : 0, background: tone(r.id), opacity: hover && hover !== r.id ? 0.28 : 1, transform: hover === r.id ? "scaleY(1.5)" : "none" }} />)}
            </div>
            <p className={`mt-2.5 text-[12.5px] ${MUTED}`}>Share of people by department</p>
          </div>

          <ul>
            {rows.map((r) => {
              const inTeams = r.people ? Math.round(((r.people - r.direct) / r.people) * 100) : 0;
              return (
                <li key={r.id}>
                  <button type="button" onClick={() => router.push(`/${slug}/departments/${r.id}`)} onMouseEnter={() => setHover(r.id)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(r.id)} onBlur={() => setHover(null)}
                    className="group relative grid w-full grid-cols-1 items-center gap-x-8 gap-y-2 py-5 text-left md:grid-cols-[minmax(0,1fr)_120px_120px_130px]">
                    <span aria-hidden="true" className="absolute -inset-x-4 inset-y-0 -z-10 rounded-xl transition-colors duration-150 group-hover:bg-hover" />
                    <span className="min-w-0">
                      <span className="flex items-center gap-3"><i className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: tone(r.id) }} /><span className="truncate text-[19px] font-semibold tracking-tight text-fg">{r.name}</span><ArrowRight size={16} className={`shrink-0 -translate-x-1 opacity-0 transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 ${MUTED}`} /></span>
                      <span className={`mt-1 block truncate pl-[22px] text-[14px] ${MUTED}`}>{r.headName ? <>Head: <span className="text-fg">{r.headName}</span></> : <span style={{ color: HL.amber }}>No head assigned</span>}{r.description && ` · ${r.description}`}</span>
                    </span>
                    <span className="tabular text-[14px] text-fg">{r.people} <span className={MUTED}>{r.people === 1 ? "person" : "people"}</span></span>
                    <span className="tabular text-[14px] text-fg">{r.teams} <span className={MUTED}>{r.teams === 1 ? "team" : "teams"}</span></span>
                    <span title={`${inTeams}% of people are in a team`}><span className="block h-[3px] overflow-hidden rounded-full bg-active"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${inTeams}%`, background: tone(r.id) }} /></span><span className={`mt-1.5 block text-[12px] ${MUTED}`}>{inTeams}% in teams</span></span>
                  </button>
                  <hr className="border-line" />
                </li>
              );
            })}
            {staff && (
              <li>
                <button type="button" onClick={() => router.push(`/${slug}/departments/unassigned`)} className="group relative flex w-full items-center gap-3 py-5 text-left">
                  <span aria-hidden="true" className="absolute -inset-x-4 inset-y-0 -z-10 rounded-xl transition-colors group-hover:bg-hover" />
                  <i className="h-2.5 w-2.5 rounded-full border border-[#7F7A69]" /><span className="flex-1 text-[17px] text-fg">Unassigned</span>
                  <span className="tabular text-[14px]" style={unassigned ? { color: HL.amber } : undefined}>{unassigned} {unassigned === 1 ? "person" : "people"}</span>
                </button>
              </li>
            )}
          </ul>
        </>
      )}

      {creating && <DepartmentFormModal mode="create" people={asPeople} existing={d.departments as unknown as Department[]} onClose={() => setCreating(false)}
        onSave={async (v) => { try { const r = await deptApi.create({ name: v.name, description: v.description, headId: v.headId || null }); router.push(`/${slug}/departments/${r.id}`); } catch (e) { setToast(toFailure(e).message); } }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}