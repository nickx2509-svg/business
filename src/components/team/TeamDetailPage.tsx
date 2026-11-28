"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, Plus, X } from "lucide-react";
import HeaderActions from "../Layout/HeaderActions";
import SlidingTabs from "../ui/SlidingTabs";
import TeamForm from "./TeamForm";
import { Modal, Avatar } from "./teamUi";
import { HL } from "../tasks/taskMarks";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";
import { teamApi, useTeam, useTeams } from "../../hook/teams/useTeams";
import { toFailure } from "../../lib/api/api-client";

const MUTED = "text-[#7F7A69]";

export default function TeamDetailPage({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const t = useTeam(id);
  const lists = useTeams();
  const x = t.detail;
  const menu = useDropdown();
  const [tab, setTab] = useState<"people" | "projects">("people");
  const [adding, setAdding] = useState(false);
  const [find, setFind] = useState("");
  const [editing, setEditing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const k = setTimeout(() => setToast(null), 3000); return () => clearTimeout(k); }, [toast]);

  const act = async (fn: () => Promise<unknown>, ok?: string) => {
    try { await fn(); if (ok) setToast(ok); t.refresh(); return true; } catch (e) { setToast(toFailure(e).message); return false; }
  };

  const Header = (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-app px-4 md:px-6">
      <button type="button" onClick={() => router.push(`/${slug}/team`)} aria-label="Back to teams" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} transition-colors hover:bg-[#303030] hover:text-fg`}><ArrowLeft size={19} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14.5px]">
        <Link href={`/${slug}/team`} className={`${MUTED} hover:text-fg`}>Teams</Link><span className="text-[#5A5D61]">/</span>
        <span className="truncate font-medium text-fg">{x ? x.name : "…"}</span>
      </nav>
      <span className="flex-1" /><HeaderActions detail />
    </div>
  );

  if (t.loading && !x) return <>{Header}<div className="page-width px-5 pt-10 md:px-8" aria-busy="true"><div className="h-10 w-80 animate-pulse rounded bg-active" /><div className="mt-8 h-40 animate-pulse rounded bg-active/60" /></div></>;
  if (t.error || !x) return <>{Header}<div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[17px] text-fg">{t.error ?? "Team not found."}</p><Link href={`/${slug}/team`} className="btn-solid mt-6 inline-flex">Back to teams</Link></div></>;

  const lead = x.members.find((m) => m.isLead);
  const online = x.members.filter((m) => m.online).length;
  const free = x.available.filter((a) => !find.trim() || a.name.toLowerCase().includes(find.trim().toLowerCase()));
  const L = lists.data;

  return (
    <>
      {Header}
      <div className="page-width page-pad px-5 pb-24 pt-10 md:px-8">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className={`text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>{x.department?.name ?? "No department"}</p>
            <h1 className="mt-2 text-[30px] font-semibold leading-tight tracking-tight text-fg">{x.name}</h1>
            <p className="font-detail mt-3 max-w-3xl text-[17px] leading-8 text-[#C9C6BC]">{x.description || "No description yet."}</p>
          </div>
          {(x.canEdit || x.canAdmin) && (
            <div ref={menu.ref} className="relative">
              <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menu.open} aria-label="Team options" className={`flex h-10 w-10 items-center justify-center rounded-lg text-fg transition-colors hover:bg-[#303030] ${menu.open ? "bg-[#303030]" : ""}`}><MoreHorizontal size={20} /></button>
              {menu.open && (
                <div role="menu" className={`absolute right-0 top-full z-40 mt-2 w-52 ${MENU_PANEL}`}>
                  {x.canEdit && <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setEditing(true); }} className={MENU_ITEM}>Edit details</button>}
                  {x.canAdmin && <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setConfirm(true); }} className={MENU_DANGER}>Archive team</button>}
                </div>
              )}
            </div>
          )}
        </div>

        <dl className="mt-9 grid grid-cols-2 gap-x-10 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
          {[["Lead", lead ? lead.name : "Not assigned"], ["People", String(x.members.length)], ["Active now", String(online)], ["Projects", String(x.projects.length)]].map(([k, v]) => (
            <div key={k}><dt className={`text-[12.5px] ${MUTED}`}>{k}</dt><dd className="mt-1 text-[17px] font-semibold text-fg" style={k === "Lead" && !lead ? { color: HL.amber } : undefined}>{v}</dd></div>
          ))}
        </dl>

        <div className="mb-1 mt-10 flex items-center justify-between border-b border-line pb-3">
          <SlidingTabs label="Team sections" value={tab} onChange={setTab} items={[{ id: "people", label: "People", count: x.members.length }, { id: "projects", label: "Projects", count: x.projects.length }]} />
          {tab === "people" && x.canEdit && <button type="button" onClick={() => setAdding((v) => !v)} className="btn-solid"><Plus size={17} /> {adding ? "Done" : "Add person"}</button>}
          {tab === "projects" && <Link href={`/${slug}/tasks?new=1`} className="btn-solid">Assign a task</Link>}
        </div>

        {tab === "people" && (
          <div>
            {adding && (
              <div className="border-b border-line py-4">
                <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Search people to add" aria-label="Search people to add" className="mb-2 h-10 w-full max-w-sm rounded-lg bg-[var(--tab-bg)] px-3.5 text-[14px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]" />
                {free.length === 0 ? <p className={`py-3 text-[14px] ${MUTED}`}>Everyone is already here.</p> : (
                  <ul className="max-h-56 overflow-y-auto">{free.map((a) => (
                    <li key={a.id} className="flex items-center gap-3 rounded-lg px-1 py-2 hover:bg-hover"><Avatar name={a.name} size={30} /><span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] text-fg">{a.name}</span><span className={`text-[12.5px] ${MUTED}`}>{a.jobTitle || "No position"}</span></span>
                      <button type="button" onClick={() => act(() => teamApi.addMember(x.id, a.id), "Added")} className="btn-quiet !h-8">Add</button></li>))}</ul>
                )}
              </div>
            )}
            <ul>{x.members.map((m) => (
              <li key={m.id} className="group flex items-center gap-4 border-b border-line px-1 py-4">
                <Avatar name={m.name} size={36} online={m.online} />
                <span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-medium text-fg">{m.name}{m.isLead && <span className="ml-2.5 text-[12.5px] font-normal" style={{ color: HL.blue }}>Lead</span>}</span><span className={`text-[13.5px] ${MUTED}`}>{m.jobTitle || "No position"}</span></span>
                <span className={`hidden text-[13px] sm:block ${MUTED}`}>{m.role.charAt(0) + m.role.slice(1).toLowerCase()}</span>
                {x.canEdit && (!m.isLead || x.canAdmin) && <button type="button" onClick={() => act(() => teamApi.removeMember(x.id, m.id), "Removed")} aria-label={`Remove ${m.name}`} className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} opacity-0 transition-opacity hover:bg-[#303030] hover:text-fg focus:opacity-100 group-hover:opacity-100`}><X size={17} /></button>}
              </li>))}</ul>
          </div>
        )}

        {tab === "projects" && (x.projects.length === 0 ? <p className={`py-16 text-center text-[14.5px] ${MUTED}`}>No projects are linked to this team yet.</p> : (
          <ul>{x.projects.map((p) => <li key={p.id}><Link href={`/${slug}/projects/${p.id}`} className="flex items-center gap-3 border-b border-line px-1 py-4 transition-colors hover:bg-hover"><span className="flex-1 text-[15.5px] font-medium text-fg">{p.name}</span><span className={`text-[13px] ${MUTED}`}>{p.status}</span></Link></li>)}</ul>
        ))}
      </div>

      {editing && L && <TeamForm mode="edit" initial={{ name: x.name, description: x.description, departmentId: x.department?.id ?? "", leadId: x.leadId ?? "" }} departments={L.allDepartments} leads={L.leads} canPickDepartment={x.canAdmin} canPickLead={x.canAdmin} onClose={() => setEditing(false)}
        onSave={async (v) => { try { await teamApi.update(x.id, { name: v.name, description: v.description, ...(x.canAdmin ? { departmentId: v.departmentId || null, leadId: v.leadId || null } : {}) }); setEditing(false); setToast("Saved"); t.refresh(); return null; } catch (e) { return toFailure(e).message; } }} />}

      {confirm && (
        <Modal label="Archive team" onClose={() => setConfirm(false)} size="sm">
          <div className="p-7"><h2 className="text-[20px] font-semibold text-fg">Archive this team?</h2><p className={`mt-2 text-[15px] leading-6 ${MUTED}`}>It leaves every list. People stay in the workspace and history is kept.</p>
            <div className="mt-6 flex justify-end gap-2"><button type="button" onClick={() => setConfirm(false)} className="btn-quiet">Cancel</button>
              <button type="button" onClick={async () => { try { await teamApi.archive(x.id); router.push(`/${slug}/team`); } catch (e) { setToast(toFailure(e).message); } }} className="btn-solid">Archive</button></div></div>
        </Modal>
      )}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </>
  );
}