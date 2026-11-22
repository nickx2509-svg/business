"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { LayoutGrid, Network, Plus, Search } from "lucide-react";
import { AvatarStack } from "./teamUi";
import TeamWindow from "./TeamWindow";
import { teamApi, useTeam, useTeams, type TeamRow } from "../../hook/teams/useTeams";
import { toFailure } from "../../lib/api/api-client";
import TeamForm from "./TeamForm";

type View = "cards" | "structure";

function Card({ t, onOpen }: { t: TeamRow; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="flex w-full flex-col rounded-2xl border border-line bg-surface p-6 text-left transition-colors duration-100 hover:border-line-strong hover:bg-hover">
      <div className="flex items-start gap-4">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-[21px] font-semibold text-olive">{(Array.from(t.name)[0] ?? "T").toUpperCase()}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[20px] font-semibold tracking-tight text-fg">{t.name}</span>
          <span className="mt-0.5 block truncate text-[15px] text-fg-muted">{t.departmentName ?? "No department"}</span>
        </span>
      </div>
      <p className="mt-4 line-clamp-2 min-h-[48px] text-[16px] leading-6 text-fg-secondary">{t.description || "No description yet."}</p>
      <div className="mt-5 flex items-center gap-3 border-t border-line pt-4">
        <AvatarStack names={t.memberNames} max={4} size={30} />
        <span className="min-w-0 flex-1 text-[15px] text-fg-secondary">
          {t.memberCount} {t.memberCount === 1 ? "person" : "people"}
          {t.online > 0 && <span className="ml-2 text-olive">· {t.online} online</span>}
        </span>
      </div>
      <p className={`mt-2 text-[15px] ${t.leadName ? "text-fg-muted" : "text-clay"}`}>{t.leadName ? `Led by ${t.leadName}` : "Needs a lead"}</p>
    </button>
  );
}

export default function TeamView({ slug }: { slug: string }) {
  const params = useSearchParams();
  const list = useTeams();
  const [view, setView] = useState<View>("cards");
  const [query, setQuery] = useState("");
  const [dept, setDept] = useState("");
  const [openId, setOpenId] = useState<string | null>(params.get("team"));
  const [modal, setModal] = useState<null | "create" | "edit">(null);
  const [toast, setToast] = useState<string | null>(null);
  const team = useTeam(openId);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const run = async (fn: () => Promise<unknown>, okMsg: string) => {
    try { await fn(); setToast(okMsg); list.reload(); team.refresh(); return null; }
    catch (e) { const m = toFailure(e).message; setToast(m); return m; }
  };

  const d = list.data;
  if (list.loading) {
    return <div className="page-width px-5 pt-2 md:px-6" aria-busy="true"><div className="mb-6 h-14 w-64 animate-pulse rounded bg-active" /><div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-56 animate-pulse rounded-2xl bg-active" />)}</div></div>;
  }
  if (list.error || !d) {
    return <div className="page-width px-5 pt-6 md:px-6"><div className="rounded-2xl border border-dashed border-line px-4 py-16 text-center"><p className="text-[17px] text-fg">Could not load teams</p><p className="mt-1 text-[15px] text-fg-muted">{list.error}</p><button type="button" onClick={list.reload} className="mt-4 h-10 rounded-lg bg-fg px-4 text-[15px] font-medium text-app">Try again</button></div></div>;
  }

  const q = query.trim().toLowerCase();
  const shown = d.teams.filter((t) => (!dept || (dept === "none" ? !t.departmentId : t.departmentId === dept)) && (!q || `${t.name} ${t.description} ${t.leadName ?? ""} ${t.departmentName ?? ""}`.toLowerCase().includes(q)));
  const groups = [...d.allDepartments.map((x) => ({ id: x.id, name: x.name })), { id: "", name: "No department" }]
    .map((g) => ({ ...g, items: shown.filter((t) => (t.departmentId ?? "") === g.id) })).filter((g) => g.items.length > 0);
  const isAdmin = d.meRole === "ADMIN";
  const x = team.detail;

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[30px] font-semibold tracking-tight text-fg">Teams</h1>
          <p className="mt-1 text-[16px] text-fg-muted">Groups of people who work on the same things. {d.teams.length} {d.teams.length === 1 ? "team" : "teams"}.</p>
        </div>
        {d.canCreate && <button type="button" onClick={() => setModal("create")} className="flex h-11 items-center gap-2 rounded-lg bg-fg px-5 text-[15px] font-medium text-app hover:opacity-90"><Plus size={17} strokeWidth={2} /> New team</button>}
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div role="tablist" aria-label="View" className="flex gap-0.5 rounded-lg bg-inset p-1">
          {([{ id: "cards", label: "Cards", icon: LayoutGrid }, { id: "structure", label: "Structure", icon: Network }] as const).map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" role="tab" aria-selected={view === id} onClick={() => setView(id)} className={`flex h-9 items-center gap-2 rounded-md px-4 text-[15px] transition-colors duration-100 ${view === id ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"}`}><Icon size={16} strokeWidth={1.7} /> {label}</button>
          ))}
        </div>
        <div className="relative w-full sm:w-72">
          <Search size={17} strokeWidth={1.6} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search teams" aria-label="Search teams" className="h-10 w-full rounded-lg border border-line bg-transparent pl-10 pr-3 text-[15px] text-fg outline-none placeholder:text-fg-disabled focus:border-line-strong" />
        </div>
        {d.allDepartments.length > 0 && (
          <select aria-label="Filter by department" value={dept} onChange={(e) => setDept(e.target.value)} className="h-10 rounded-lg border border-line bg-transparent px-3 text-[15px] text-fg outline-none focus:border-line-strong">
            <option value="">All departments</option>
            {d.allDepartments.map((x2) => <option key={x2.id} value={x2.id}>{x2.name}</option>)}
            <option value="none">No department</option>
          </select>
        )}
        <Link href={`/${slug}/people`} className="ml-auto text-[15px] text-fg-secondary underline underline-offset-4 hover:text-fg">Go to People</Link>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line px-4 py-20 text-center">
          <p className="text-[18px] text-fg">{d.teams.length === 0 ? "No teams yet" : "No teams match"}</p>
          <p className="mt-1 text-[15px] text-fg-muted">{d.teams.length === 0 ? "Teams bring people together around the same work." : "Try a different search or department."}</p>
          {d.teams.length === 0 && d.canCreate && <button type="button" onClick={() => setModal("create")} className="mt-5 h-10 rounded-lg bg-fg px-4 text-[15px] font-medium text-app hover:opacity-90">Create the first team</button>}
        </div>
      ) : view === "cards" ? (
        <div className="space-y-10">
          {groups.map((g) => (
            <section key={g.id || "none"} aria-label={g.name}>
              <h2 className="mb-4 text-[18px] font-semibold text-fg">{g.name} <span className="ml-1 text-[15px] font-normal text-fg-muted">{g.items.length}</span></h2>
              <div className="grid gap-5 md:grid-cols-2 2xl:grid-cols-3">{g.items.map((t) => <Card key={t.id} t={t} onOpen={() => setOpenId(t.id)} />)}</div>
            </section>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          {groups.map((g) => (
            <section key={g.id || "none"} className="rounded-2xl border border-line bg-surface">
              <h2 className="border-b border-line px-6 py-4 text-[18px] font-semibold text-fg">{g.name}</h2>
              <ul className="divide-y divide-line">
                {g.items.map((t) => (
                  <li key={t.id}>
                    <button type="button" onClick={() => setOpenId(t.id)} className="flex w-full flex-wrap items-center gap-x-6 gap-y-1 px-6 py-4 text-left hover:bg-hover">
                      <span className="min-w-0 flex-1 basis-48"><span className="block truncate text-[17px] font-medium text-fg">{t.name}</span><span className={`block text-[15px] ${t.leadName ? "text-fg-muted" : "text-clay"}`}>{t.leadName ? `Led by ${t.leadName}` : "Needs a lead"}</span></span>
                      <AvatarStack names={t.memberNames} max={5} size={30} />
                      <span className="w-24 text-right text-[15px] text-fg-secondary">{t.memberCount} {t.memberCount === 1 ? "person" : "people"}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}

      {openId && modal !== "edit" && (
        <TeamWindow
          slug={slug} detail={x} loading={team.loading} error={team.error} meId={d.meId}
          onClose={() => { setOpenId(null); window.history.replaceState(null, "", `/${slug}/team`); }}
          onEdit={() => setModal("edit")}
          onAdd={(uid) => run(() => teamApi.addMember(openId, uid), "Person added")}
          onRemove={(uid) => run(() => teamApi.removeMember(openId, uid), "Person removed")}
          onArchive={async () => { if (!(await run(() => teamApi.archive(openId), "Team archived"))) setOpenId(null); }}
        />
      )}

      {modal === "create" && (
        <TeamForm mode="create" departments={d.createDepartments} leads={d.leads} canPickDepartment={d.createDepartments.length > 0} canPickLead={isAdmin}
          onClose={() => setModal(null)}
          onSave={async (v) => {
            try {
              const r = await teamApi.create({ name: v.name, description: v.description, departmentId: v.departmentId || null, leadId: v.leadId || null });
              setModal(null); setToast("Team created"); list.reload(); setOpenId(r.id); return null;
            } catch (e) { return toFailure(e).message; }
          }} />
      )}
      {modal === "edit" && x && (
        <TeamForm mode="edit" initial={{ name: x.name, description: x.description, departmentId: x.department?.id ?? "", leadId: x.leadId ?? "" }}
          departments={d.allDepartments} leads={d.leads} canPickDepartment={x.canAdmin} canPickLead={x.canAdmin}
          onClose={() => setModal(null)}
          onSave={async (v) => {
            const err = await run(() => teamApi.update(x.id, { name: v.name, description: v.description, ...(x.canAdmin ? { departmentId: v.departmentId || null, leadId: v.leadId || null } : {}) }), "Team updated");
            if (!err) setModal(null);
            return err;
          }} />
      )}

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-4 py-2.5 text-[15px] font-medium text-app">{toast}</div>}
    </div>
  );
}