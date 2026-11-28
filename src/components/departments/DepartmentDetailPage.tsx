"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Plus, UserMinus } from "lucide-react";
import HeaderActions from "../Layout/HeaderActions";
import GlassBar from "../Layout/GlassBar";
import SlidingTabs from "../ui/SlidingTabs";
import Dropdown from "../ui/Dropdown";
import { DepartmentFormModal } from "./DepartmentModals";
import { Avatar, Modal } from "../team/teamUi";
import { HL } from "../tasks/taskMarks";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";
import type { Department, Person } from "../team/teamData";
import { deptApi, useDepartment, useDepartments } from "../../hook/departments/useDepartments";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";

export default function DepartmentDetailPage({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const unassignedView = id === "unassigned";
  const lists = useDepartments();
  const dep = useDepartment(unassignedView ? null : id);
  const x = dep.detail;
  const L = lists.data;
  const menu = useDropdown();
  const [tab, setTab] = useState<"teams" | "people" | "projects">("teams");
  const [teamName, setTeamName] = useState("");
  const [addTeam, setAddTeam] = useState(false);
  const [pick, setPick] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const act = async (fn: () => Promise<unknown>, ok?: string) => {
    try { await fn(); if (ok) setToast(ok); dep.refresh(); lists.reload(); return true; } catch (e) { setToast(toFailure(e).message); return false; }
  };

  const Header = (
    <GlassBar><div className="flex h-14 items-center gap-3 px-4 md:px-6">
      <button type="button" onClick={() => router.push(`/${slug}/departments`)} aria-label="Back to departments" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} transition-colors hover:bg-[#303030] hover:text-fg`}><ArrowLeft size={19} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14.5px]"><Link href={`/${slug}/departments`} className={`${MUTED} hover:text-fg`}>Departments</Link><span className="text-[#5A5D61]">/</span><span className="truncate font-medium text-fg">{unassignedView ? "Unassigned" : x ? x.name : "…"}</span></nav>
      <span className="flex-1" /><HeaderActions detail />
    </div></GlassBar>
  );

  /* ---------- people who belong to no department ---------- */
  if (unassignedView) {
    const free = (L?.people ?? []).filter((p) => !p.departmentId);
    const targets = (L?.departments ?? []).filter((d) => d.canEdit);
    return (
      <>{Header}
        <div className="page-width page-pad px-5 pb-24 pt-10 md:px-8">
          <h1 className="text-[30px] font-semibold tracking-tight text-fg">Unassigned</h1>
          <p className={`mt-2 text-[15px] ${MUTED}`}>People who are not in any department yet.</p>
          {!L ? <div className="mt-10 h-40 animate-pulse rounded bg-active/60" /> : free.length === 0 ? <p className={`py-24 text-center text-[14.5px] ${MUTED}`}>Everyone belongs to a department.</p> : (
            <ul className="mt-8">{free.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center gap-4 border-b border-line py-4">
                <Avatar name={p.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-medium text-fg">{p.name}</span><span className={`text-[13.5px] ${MUTED}`}>{p.jobTitle || "No position"}</span></span>
                {targets.length > 0 && <Dropdown label={`Assign ${p.name}`} value="" onChange={(v) => v && act(() => deptApi.addPerson(v, p.id), "Person assigned")} options={[{ v: "", l: "Assign to…" }, ...targets.map((t) => ({ v: t.id, l: t.name }))]} />}
              </li>))}</ul>
          )}
        </div>
        {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
      </>
    );
  }

  if (dep.loading && !x) return <>{Header}<div className="page-width px-5 pt-10 md:px-8" aria-busy="true"><div className="h-10 w-72 animate-pulse rounded bg-active" /><div className="mt-8 h-40 animate-pulse rounded bg-active/60" /></div></>;
  if (dep.error || !x) return <>{Header}<div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[17px] text-fg">{dep.error ?? "Department not found."}</p><Link href={`/${slug}/departments`} className="btn-solid mt-6 inline-flex">Back to departments</Link></div></>;

  const edit = x.canEdit;
  const people = [...x.teams.flatMap((t) => t.members), ...x.direct].filter((m, i, a) => a.findIndex((z) => z.id === m.id) === i);
  const outsiders = (L?.people ?? []).filter((p) => p.departmentId !== x.id && (L?.meRole === "ADMIN" || !p.departmentId));
  const asPeople = (L?.people ?? []).map((p) => ({ id: p.id, name: p.name, role: p.role })) as unknown as Person[];

  return (
    <>
      {Header}
      <div className="page-width page-pad px-5 pb-24 pt-10 md:px-8">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-fg">{x.name}</h1>
            <p className="font-detail mt-3 max-w-3xl text-[17px] leading-8 text-[#C9C6BC]">{x.description || "No description yet."}</p>
          </div>
          {(edit || L?.meRole === "ADMIN") && (
            <div ref={menu.ref} className="relative">
              <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menu.open} aria-label="Department options" className={`flex h-10 w-10 items-center justify-center rounded-lg text-fg transition-colors hover:bg-[#303030] ${menu.open ? "bg-[#303030]" : ""}`}><MoreHorizontal size={20} /></button>
              {menu.open && <div role="menu" className={`absolute right-0 top-full z-40 mt-2 w-52 ${MENU_PANEL}`}>
                {edit && <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setEditing(true); }} className={MENU_ITEM}>Edit details</button>}
                {L?.meRole === "ADMIN" && <button type="button" role="menuitem" disabled={x.stats.teams > 0 || x.stats.people > 0} onClick={() => { menu.setOpen(false); setConfirm(true); }} className={`${MENU_DANGER} disabled:opacity-40`}>Delete department</button>}
              </div>}
            </div>
          )}
        </div>

        <dl className="mt-9 grid grid-cols-2 gap-x-10 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
          {[["Head", x.head ? x.head.name : "Not assigned"], ["People", String(x.stats.people)], ["Teams", String(x.stats.teams)], ["Projects", String(x.projects.length)]].map(([k, v]) => (
            <div key={k}><dt className={`text-[12.5px] ${MUTED}`}>{k}</dt><dd className="mt-1 text-[17px] font-semibold text-fg" style={k === "Head" && !x.head ? { color: HL.amber } : undefined}>{v}</dd></div>
          ))}
        </dl>

        <div className="mb-1 mt-10 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
          <SlidingTabs label="Department sections" value={tab} onChange={setTab} items={[{ id: "teams", label: "Teams", count: x.teams.length }, { id: "people", label: "People", count: people.length }, { id: "projects", label: "Projects", count: x.projects.length }]} />
          {tab === "teams" && edit && <button type="button" onClick={() => setAddTeam((v) => !v)} className="btn-solid"><Plus size={17} /> {addTeam ? "Cancel" : "New team"}</button>}
        </div>

        {tab === "teams" && (
          <div>
            {addTeam && <form className="flex gap-2 border-b border-line py-4" onSubmit={async (e) => { e.preventDefault(); if (await act(() => deptApi.createTeam(x.id, { name: teamName }), "Team created")) { setTeamName(""); setAddTeam(false); } }}>
              <input autoFocus value={teamName} onChange={(e) => setTeamName(e.target.value)} maxLength={60} placeholder="Team name" aria-label="Team name" className="h-10 max-w-sm flex-1 rounded-lg bg-[var(--tab-bg)] px-3.5 text-[14.5px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]" /><button type="submit" disabled={teamName.trim().length < 2} className="btn-solid">Create</button></form>}
            {x.teams.length === 0 ? <p className={`py-16 text-center text-[14.5px] ${MUTED}`}>No teams in this department yet.</p> : (
              <ul>{x.teams.map((t) => (
                <li key={t.id} className="border-b border-line py-5">
                  <Link href={`/${slug}/team/${t.id}`} className="group flex items-baseline gap-3"><span className="text-[17px] font-semibold text-fg group-hover:text-[#70B8FE]">{t.name}</span><span className={`text-[13.5px] ${MUTED}`}>{t.members.length} {t.members.length === 1 ? "member" : "members"}</span></Link>
                  {t.description && <p className={`mt-1 text-[14px] ${MUTED}`}>{t.description}</p>}
                  <p className={`mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[13.5px] ${MUTED}`}>{t.members.length ? t.members.map((m) => <span key={m.id}>{m.name}</span>) : "No members yet"}</p>
                </li>))}</ul>
            )}
          </div>
        )}

        {tab === "people" && (
          <div>
            {edit && L && outsiders.length > 0 && (
              <div className="flex items-center gap-2 border-b border-line py-3">
                <Dropdown label="Add a person" value={pick} onChange={setPick} options={[{ v: "", l: "Add a person" }, ...outsiders.map((p) => ({ v: p.id, l: p.departmentId ? `${p.name} (moves here)` : p.name }))]} />
                <button type="button" disabled={!pick} onClick={() => act(async () => { await deptApi.addPerson(x.id, pick); setPick(""); }, "Person added")} className="btn-solid">Add</button>
              </div>
            )}
            {people.length === 0 ? <p className={`py-16 text-center text-[14.5px] ${MUTED}`}>No people yet.</p> : (
              <ul>{people.map((m) => {
                const direct = x.direct.some((d) => d.id === m.id);
                return (
                  <li key={m.id} className="group flex flex-wrap items-center gap-4 border-b border-line py-4">
                    <Avatar name={m.name} size={36} /><span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-medium text-fg">{m.name}{x.head?.id === m.id && <span className="ml-2.5 text-[12.5px] font-normal" style={{ color: HL.blue }}>Head</span>}</span><span className={`text-[13.5px] ${MUTED}`}>{m.jobTitle || "No position"}{direct && " · not in a team"}</span></span>
                    {edit && direct && x.teams.length > 0 && <Dropdown label={`Add ${m.name} to a team`} value="" onChange={(v) => v && act(() => deptApi.addToTeam(x.id, v, m.id), "Added to team")} options={[{ v: "", l: "Add to team" }, ...x.teams.map((t) => ({ v: t.id, l: t.name }))]} />}
                    {edit && <button type="button" onClick={() => act(() => deptApi.removePerson(x.id, m.id), "Removed from department")} aria-label={`Remove ${m.name}`} className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} opacity-0 transition-opacity hover:bg-[#303030] hover:text-fg focus:opacity-100 group-hover:opacity-100`}><UserMinus size={17} /></button>}
                  </li>);
              })}</ul>
            )}
          </div>
        )}

        {tab === "projects" && (x.projects.length === 0 ? <p className={`py-16 text-center text-[14.5px] ${MUTED}`}>No projects are connected to this department.</p> : (
          <ul>{x.projects.map((p) => <li key={p.id}><Link href={`/${slug}/projects/${p.id}`} className="flex items-center gap-3 border-b border-line py-4 transition-colors hover:bg-hover"><span className="flex-1 text-[15.5px] font-medium text-fg">{p.name}</span><span className={`text-[13px] ${MUTED}`}>{p.status}</span></Link></li>)}</ul>
        ))}
      </div>

      {editing && L && <DepartmentFormModal mode="edit" initial={{ id: x.id, name: x.name, description: x.description, headId: x.head?.id ?? "" } as unknown as Department} people={asPeople} existing={L.departments as unknown as Department[]} onClose={() => setEditing(false)}
        onSave={async (v) => { if (await act(() => deptApi.update(x.id, { name: v.name, description: v.description, headId: v.headId || null }), "Saved")) setEditing(false); }} />}
      {confirm && <Modal label="Delete department" onClose={() => setConfirm(false)} size="sm"><div className="p-7"><h2 className="text-[20px] font-semibold text-fg">Delete this department?</h2><p className={`mt-2 text-[15px] leading-6 ${MUTED}`}>This cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setConfirm(false)} className="btn-quiet">Cancel</button><button type="button" onClick={async () => { try { await deptApi.remove(x.id); router.push(`/${slug}/departments`); } catch (e) { setToast(toFailure(e).message); setConfirm(false); } }} className="btn-solid">Delete</button></div></div></Modal>}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </>
  );
}