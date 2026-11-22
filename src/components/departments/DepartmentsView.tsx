"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, ChevronDown, Pencil, Plus, Search, Trash2, UserMinus, UserPlus } from "lucide-react";
import { Avatar, RoleBadge, SectionTitle, field } from "../team/teamUi";
import { DepartmentFormModal } from "./DepartmentModals";
import type { Department, Person } from "../team/teamData";
import { deptApi, useDepartment, useDepartments, type Member } from "../../hook/departments/useDepartments";
import { toFailure } from "../../lib/api/api-client";

const NONE = "__none";
const iconBtn = "flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg";
const ghost = "flex h-7 items-center gap-1 rounded-lg px-2 text-[12.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg";
const smallBtn = "h-7 rounded-lg border border-line-strong px-2.5 text-[12.5px] text-fg transition-colors duration-100 hover:bg-hover";

type Props = { slug: string };

export default function DepartmentsView({ slug }: Props) {
  const list = useDepartments();
  const [selected, setSelected] = useState<string | null>(null);
  const [showDetail, setShowDetail] = useState(false);
  const [query, setQuery] = useState("");
  const [modal, setModal] = useState<null | "create" | "edit">(null);
  const [openTeams, setOpenTeams] = useState<Set<string>>(new Set());
  const [picker, setPicker] = useState<string | null>(null); // "dept" or a team id
  const [teamName, setTeamName] = useState("");
  const [addingTeam, setAddingTeam] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const d = list.data;
  const isAdmin = d?.meRole === "ADMIN";
  const realId = selected && selected !== NONE ? selected : null;
  const dep = useDepartment(realId);

  /* Open the first department when the list arrives */
  useEffect(() => {
    if (d && !selected && d.departments[0]) setSelected(d.departments[0].id);
  }, [d, selected]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const act = async (fn: () => Promise<unknown>, okMsg: string) => {
    try {
      await fn();
      setToast(okMsg);
      await Promise.all([list.reload(), Promise.resolve(dep.refresh())]);
      return true;
    } catch (e) {
      setToast(toFailure(e).message);
      return false;
    }
  };

  if (list.loading) {
    return (
      <div className="page-width px-5 pt-2 md:px-6" aria-busy="true">
        <div className="mb-5 h-12 w-56 animate-pulse rounded bg-active" />
        <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
          <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-active" />)}</div>
          <div className="h-64 animate-pulse rounded-xl bg-active" />
        </div>
      </div>
    );
  }
  if (list.error || !d) {
    return (
      <div className="page-width px-5 pt-6 md:px-6">
        <div className="rounded-xl border border-dashed border-line px-4 py-14 text-center">
          <p className="text-[14px] text-fg">Could not load departments</p>
          <p className="mt-1 text-[13px] text-fg-muted">{list.error}</p>
          <button type="button" onClick={list.reload} className="mt-4 h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90">Try again</button>
        </div>
      </div>
    );
  }

  const q = query.trim().toLowerCase();
  const rail = d.departments.filter((x) => !q || `${x.name} ${x.description} ${x.headName ?? ""}`.toLowerCase().includes(q));
  const unassigned = d.people.filter((p) => !p.departmentId);
  const staffCanPick = d.meRole !== "EMPLOYEE";

  const choose = (id: string) => {
    setSelected(id); setShowDetail(true); setPicker(null); setAddingTeam(false); setConfirmDelete(false);
  };
  const toggleTeam = (id: string) => setOpenTeams((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n; });

  /* ---------- detail ---------- */
  const detail = () => {
    if (dep.loading && !dep.detail) return <div className="h-64 animate-pulse rounded-xl bg-active" />;
    if (dep.error) return <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-[13px] text-fg-muted">{dep.error}</p>;
    const x = dep.detail;
    if (!x) return null;
    const edit = x.canEdit;

    // Who can be added to this department: managers only the unassigned, admins anyone outside it
    const outsiders = d.people.filter((p) => p.departmentId !== x.id && (isAdmin || !p.departmentId));
    const name = (id: string | null) => d.departments.find((r) => r.id === id)?.name ?? "No department";

    const memberRow = (m: Member, actions: React.ReactNode) => (
      <li key={m.id} className="flex items-center gap-3 px-3 py-2">
        <Avatar name={m.name} size={28} />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-[13.5px] text-fg">{m.id === d.meId ? `${m.name} (you)` : m.name}</span>
            {x.head?.id === m.id && <span className="rounded-md bg-active px-1.5 py-0.5 text-[10.5px] text-fg-secondary">Head</span>}
            {m.departmentId !== x.id && <span className="rounded-md border border-line px-1.5 py-0.5 text-[10.5px] text-fg-muted">{name(m.departmentId)}</span>}
          </span>
          <span className="block truncate text-[12px] text-fg-muted">{m.jobTitle || "No position"}</span>
        </span>
        <span className="hidden sm:block"><RoleBadge role={m.role} /></span>
        {actions}
      </li>
    );

    return (
      <div className="min-w-0 space-y-7">
        <div>
          <button type="button" onClick={() => setShowDetail(false)} className="mb-3 inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg lg:hidden">
            <ArrowLeft size={14} strokeWidth={1.7} /> All departments
          </button>
          <div className="flex flex-wrap items-start gap-3">
            <div className="min-w-0 flex-1">
              <h2 className="text-[20px] font-semibold tracking-tight text-fg">{x.name}</h2>
              <p className="mt-1 max-w-xl text-[13.5px] leading-6 text-fg-secondary">{x.description || "No description yet."}</p>
            </div>
            {edit && (
              <button type="button" onClick={() => setModal("edit")} className="flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[13px] text-fg hover:bg-hover">
                <Pencil size={13} strokeWidth={1.7} /> Edit
              </button>
            )}
          </div>
          <div className="mt-3 flex items-center gap-2.5">
            {x.head ? (
              <><Avatar name={x.head.name} size={30} /><div><p className="text-[13.5px] text-fg">{x.head.name}</p><p className="text-[12px] text-fg-muted">Department head</p></div></>
            ) : <p className="text-[13px] text-fg-muted">No department head yet.</p>}
          </div>
        </div>

        <dl className="grid grid-cols-3 overflow-hidden rounded-xl border border-line bg-surface">
          {[{ k: "People", v: x.stats.people }, { k: "Teams", v: x.stats.teams }, { k: "Direct members", v: x.stats.direct }].map((s, i) => (
            <div key={s.k} className={`px-4 py-3 ${i > 0 ? "border-l border-line" : ""}`}>
              <dt className="text-[12px] text-fg-muted">{s.k}</dt>
              <dd className="tabular mt-1 text-[20px] font-semibold text-fg">{s.v}</dd>
            </div>
          ))}
        </dl>

        {/* Teams */}
        <section>
          <SectionTitle right={edit && <button type="button" onClick={() => setAddingTeam((v) => !v)} className={ghost}><Plus size={13} strokeWidth={2} /> {addingTeam ? "Cancel" : "New team"}</button>}>Teams</SectionTitle>
          {addingTeam && (
            <form className="mb-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (await act(() => deptApi.createTeam(x.id, { name: teamName }), "Team created")) { setTeamName(""); setAddingTeam(false); } }}>
              <input value={teamName} onChange={(e) => setTeamName(e.target.value)} maxLength={60} autoFocus placeholder="Team name" aria-label="Team name" className={`${field} h-9`} />
              <button type="submit" disabled={teamName.trim().length < 2} className="h-9 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-app disabled:opacity-40">Create</button>
            </form>
          )}
          {x.teams.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-[13px] text-fg-muted">No teams in this department yet.</p>
          ) : (
            <ul className="overflow-hidden rounded-xl border border-line bg-surface">
              {x.teams.map((t, i) => {
                const open = openTeams.has(t.id);
                const free = d.people.filter((p) => !t.members.some((m) => m.id === p.id));
                return (
                  <li key={t.id} className={i > 0 ? "border-t border-line" : ""}>
                    <button type="button" onClick={() => toggleTeam(t.id)} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hover">
                      <ChevronDown size={15} strokeWidth={1.8} className={`shrink-0 text-fg-muted transition-transform duration-150 ${open ? "" : "-rotate-90"}`} />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-[14px] font-medium text-fg">{t.name}</span>
                        <span className="block text-[12px] text-fg-muted">{t.members.length} {t.members.length === 1 ? "member" : "members"}</span>
                      </span>
                    </button>
                    {open && (
                      <div className="space-y-2 border-t border-line bg-inset/40 px-4 py-3.5">
                        {t.description && <p className="text-[13px] text-fg-secondary">{t.description}</p>}
                        {edit && (
                          <div className="flex justify-end">
                            <button type="button" onClick={() => setPicker(picker === t.id ? null : t.id)} className={ghost}><Plus size={13} strokeWidth={2} /> {picker === t.id ? "Done" : "Add member"}</button>
                          </div>
                        )}
                        {picker === t.id && (
                          <div className="max-h-48 overflow-y-auto rounded-lg border border-line bg-surface p-1.5">
                            {free.length === 0 ? <p className="px-2 py-3 text-center text-[12.5px] text-fg-muted">Everyone is already in this team.</p> : free.map((p) => (
                              <div key={p.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
                                <Avatar name={p.name} size={26} />
                                <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{p.name}</span>
                                <button type="button" onClick={() => act(() => deptApi.addToTeam(x.id, t.id, p.id), "Added to team")} className={smallBtn}>Add</button>
                              </div>
                            ))}
                          </div>
                        )}
                        {t.members.length === 0 ? <p className="text-[13px] text-fg-muted">No members yet.</p> : (
                          <ul className="divide-y divide-line rounded-lg border border-line bg-surface">
                            {t.members.map((m) => memberRow(m, edit && (
                              <button type="button" onClick={() => act(() => deptApi.removeFromTeam(x.id, t.id, m.id), "Removed from team")} title="Remove from team" aria-label={`Remove ${m.name} from team`} className={iconBtn}><UserMinus size={14} strokeWidth={1.6} /></button>
                            )))}
                          </ul>
                        )}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Direct members */}
        <section>
          <SectionTitle right={edit && staffCanPick && <button type="button" onClick={() => setPicker(picker === "dept" ? null : "dept")} className={ghost}><UserPlus size={13} strokeWidth={1.8} /> {picker === "dept" ? "Done" : "Add person"}</button>}>Direct members</SectionTitle>
          <p className="-mt-1 mb-2 text-[12px] text-fg-muted">People in this department who are not in any of its teams.</p>
          {picker === "dept" && (
            <div className="mb-3 max-h-56 overflow-y-auto rounded-lg border border-line bg-inset/50 p-1.5">
              {outsiders.length === 0 ? <p className="px-2 py-3 text-center text-[12.5px] text-fg-muted">No one available to add.</p> : outsiders.map((p) => (
                <div key={p.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
                  <Avatar name={p.name} size={26} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] text-fg">{p.name}</span>
                    <span className="block truncate text-[11.5px] text-fg-muted">{p.departmentId ? `Moves from ${name(p.departmentId)}` : "No department yet"}</span>
                  </span>
                  <button type="button" onClick={() => act(() => deptApi.addPerson(x.id, p.id), "Person added")} className={smallBtn}>Add</button>
                </div>
              ))}
            </div>
          )}
          {x.direct.length === 0 ? <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[13px] text-fg-muted">Everyone here belongs to a team.</p> : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {x.direct.map((m) => memberRow(m, edit && (
                <span className="flex items-center gap-1.5">
                  {x.teams.length > 0 && (
                    <select aria-label={`Add ${m.name} to a team`} value="" onChange={(e) => e.target.value && act(() => deptApi.addToTeam(x.id, e.target.value, m.id), "Added to team")} className={`${field} h-8 !w-auto max-w-[140px] py-0 text-[12.5px]`}>
                      <option value="">Add to team</option>
                      {x.teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                    </select>
                  )}
                  <button type="button" onClick={() => act(() => deptApi.removePerson(x.id, m.id), "Removed from department")} title="Remove from department" aria-label={`Remove ${m.name} from department`} className={iconBtn}><UserMinus size={14} strokeWidth={1.6} /></button>
                </span>
              )))}
            </ul>
          )}
        </section>

        {/* Projects */}
        <section>
          <SectionTitle>Projects</SectionTitle>
          {x.projects.length === 0 ? <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-[13px] text-fg-muted">No projects connected to this department.</p> : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {x.projects.map((p) => (
                <li key={p.id}><a href={`/${slug}/projects/${p.id}`} className="flex items-center gap-2 rounded-xl border border-line bg-surface px-4 py-3 hover:bg-hover"><span className="min-w-0 flex-1 truncate text-[13.5px] text-fg">{p.name}</span>{p.status && <span className="text-[12px] text-fg-muted">{p.status}</span>}</a></li>
              ))}
            </ul>
          )}
        </section>

        {isAdmin && (
          <div className="border-t border-line pt-5">
            {confirmDelete ? (
              <div className="flex flex-wrap items-center gap-2">
                <p className="min-w-0 flex-1 text-[12.5px] text-fg-secondary">Delete {x.name}? This cannot be undone.</p>
                <button type="button" onClick={() => setConfirmDelete(false)} className="h-8 rounded-lg px-3 text-[13px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
                <button type="button" onClick={async () => { if (await act(() => deptApi.remove(x.id), "Department deleted")) { setSelected(null); setShowDetail(false); setConfirmDelete(false); } }} className="h-8 rounded-lg bg-danger px-3.5 text-[13px] font-medium text-app hover:opacity-90">Delete department</button>
              </div>
            ) : (
              <>
                <button type="button" disabled={x.stats.teams > 0 || x.stats.people > 0} onClick={() => setConfirmDelete(true)} className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-danger hover:bg-danger-soft disabled:opacity-40 disabled:hover:bg-transparent"><Trash2 size={14} strokeWidth={1.6} /> Delete department</button>
                {(x.stats.teams > 0 || x.stats.people > 0) && <p className="mt-1.5 text-[12px] text-fg-muted">Move its people and remove its teams first.</p>}
              </>
            )}
          </div>
        )}
      </div>
    );
  };

  const unassignedView = () => (
    <div className="min-w-0 space-y-4">
      <button type="button" onClick={() => setShowDetail(false)} className="inline-flex items-center gap-1.5 text-[13px] text-fg-muted hover:text-fg lg:hidden"><ArrowLeft size={14} strokeWidth={1.7} /> All departments</button>
      <div><h2 className="text-[20px] font-semibold tracking-tight text-fg">Unassigned</h2><p className="mt-1 text-[13.5px] text-fg-secondary">People who are not in any department yet.</p></div>
      {unassigned.length === 0 ? <p className="rounded-xl border border-dashed border-line px-4 py-12 text-center text-[13px] text-fg-muted">Everyone belongs to a department.</p> : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {unassigned.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
              <Avatar name={p.name} size={32} />
              <span className="min-w-0 flex-1"><span className="block truncate text-[13.5px] font-medium text-fg">{p.name}</span><span className="block truncate text-[12px] text-fg-muted">{p.jobTitle || "No position"}</span></span>
              <RoleBadge role={p.role} />
              {d.departments.some((r) => r.canEdit) && (
                <select aria-label={`Assign ${p.name} to a department`} value="" onChange={(e) => e.target.value && act(() => deptApi.addPerson(e.target.value, p.id), "Person assigned")} className={`${field} h-8 !w-auto max-w-[150px] py-0 text-[12.5px]`}>
                  <option value="">Assign to…</option>
                  {d.departments.filter((r) => r.canEdit).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  const asPeople = d.people.map((p) => ({ id: p.id, name: p.name, role: p.role })) as unknown as Person[];
  const current = dep.detail;

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">Departments</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">{d.departments.length} departments · {d.people.length || "—"} people</p>
        </div>
        {d.canCreate && (
          <button type="button" onClick={() => setModal("create")} className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app hover:opacity-90"><Plus size={15} strokeWidth={2} /> New department</button>
        )}
      </div>

      {d.departments.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line px-4 py-16 text-center">
          <p className="text-[14px] text-fg">No departments yet</p>
          <p className="mt-1 text-[13px] text-fg-muted">Departments group your teams and people.</p>
          {d.canCreate && <button type="button" onClick={() => setModal("create")} className="mt-4 h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90">Create a department</button>}
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[300px_minmax(0,1fr)]">
          <nav aria-label="Departments" className={`${showDetail ? "hidden" : "block"} lg:block lg:self-start`}>
            <div className="relative mb-3">
              <Search size={15} strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted" />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search departments" aria-label="Search departments" className="h-8 w-full rounded-lg border border-line bg-transparent pl-8 pr-3 text-[13px] text-fg outline-none placeholder:text-fg-disabled focus:border-line-strong" />
            </div>
            <ul className="space-y-1">
              {rail.map((r) => {
                const pct = r.people ? ((r.people - r.direct) / r.people) * 100 : 0;
                return (
                  <li key={r.id}>
                    <button type="button" onClick={() => choose(r.id)} aria-current={selected === r.id ? "true" : undefined} className={`w-full rounded-xl border px-3.5 py-3 text-left transition-colors duration-100 ${selected === r.id ? "border-line-strong bg-active" : "border-transparent hover:bg-hover"}`}>
                      <span className="flex items-baseline gap-2"><span className="min-w-0 flex-1 truncate text-[14px] font-semibold text-fg">{r.name}</span><span className="tabular text-[12px] text-fg-muted">{r.people}</span></span>
                      <span className="mt-0.5 block truncate text-[12px] text-fg-muted">{r.headName ?? "No head"} · {r.teams} {r.teams === 1 ? "team" : "teams"}</span>
                      <span className="mt-2 flex h-1 overflow-hidden rounded-full bg-line"><span className="block h-full bg-fg-secondary" style={{ width: `${pct}%` }} /></span>
                    </button>
                  </li>
                );
              })}
              {rail.length === 0 && <li className="px-2 py-6 text-center text-[13px] text-fg-muted">No departments match.</li>}
              {staffCanPick && (
                <li className="pt-2">
                  <button type="button" onClick={() => choose(NONE)} className={`flex w-full items-center gap-2 rounded-xl border px-3.5 py-2.5 text-left ${selected === NONE ? "border-line-strong bg-active" : "border-transparent hover:bg-hover"}`}>
                    <span className="flex-1 text-[13.5px] text-fg-secondary">Unassigned</span>
                    <span className={`tabular text-[12px] ${unassigned.length ? "text-warning" : "text-fg-muted"}`}>{unassigned.length}</span>
                  </button>
                </li>
              )}
            </ul>
          </nav>

          <div className={`${showDetail ? "block" : "hidden"} lg:block`}>{selected === NONE ? unassignedView() : detail()}</div>
        </div>
      )}

      {modal === "create" && (
        <DepartmentFormModal mode="create" people={asPeople} existing={d.departments as unknown as Department[]} onClose={() => setModal(null)}
          onSave={async (v) => { if (await act(() => deptApi.create({ name: v.name, description: v.description, headId: v.headId || null }), "Department created")) setModal(null); }} />
      )}
      {modal === "edit" && current && (
        <DepartmentFormModal mode="edit" initial={{ id: current.id, name: current.name, description: current.description, headId: current.head?.id ?? "" } as Department}
          people={asPeople} existing={d.departments as unknown as Department[]} onClose={() => setModal(null)}
          onSave={async (v) => { if (await act(() => deptApi.update(current.id, { name: v.name, description: v.description, headId: v.headId || null }), "Department updated")) setModal(null); }} />
      )}

      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-2 text-[13px] font-medium text-app">{toast}</div>}
    </div>
  );
}