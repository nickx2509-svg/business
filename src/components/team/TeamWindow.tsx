"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, Crown, Pencil, Plus, Trash2, UserMinus } from "lucide-react";
import { Avatar, CloseButton, Modal, RoleBadge } from "./teamUi";
import type { Detail } from "../../hook/teams/useTeams";

type Props = {
  slug: string;
  detail: Detail | null;
  loading: boolean;
  error: string | null;
  meId: string;
  onClose: () => void;
  onEdit: () => void;
  onAdd: (userId: string) => void;
  onRemove: (userId: string) => void;
  onArchive: () => void;
};

const quiet = "flex h-9 items-center gap-1.5 rounded-lg px-3 text-[15px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg";

export default function TeamWindow({ slug, detail: x, loading, error, meId, onClose, onEdit, onAdd, onRemove, onArchive }: Props) {
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(false);

  return (
    <Modal label={x?.name ?? "Team"} onClose={onClose} size="lg">
      {loading && !x ? (
        <div className="space-y-3 p-6"><div className="h-8 w-56 animate-pulse rounded bg-active" /><div className="h-40 animate-pulse rounded-xl bg-active" /></div>
      ) : error || !x ? (
        <div className="p-8 text-center"><p className="text-[16px] text-fg">{error ?? "Team not found."}</p><button type="button" onClick={onClose} className="mt-4 h-10 rounded-lg bg-fg px-4 text-[15px] text-app">Close</button></div>
      ) : (
        <>
          <div className="flex shrink-0 items-start gap-4 border-b border-line px-6 py-5">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sand text-[21px] font-semibold text-olive">{(Array.from(x.name)[0] ?? "T").toUpperCase()}</span>
            <div className="min-w-0 flex-1">
              <h2 className="truncate text-[24px] font-semibold tracking-tight text-fg">{x.name}</h2>
              <p className="mt-0.5 flex items-center gap-1.5 text-[15px] text-fg-muted"><Building2 size={15} strokeWidth={1.6} /> {x.department?.name ?? "No department"}</p>
            </div>
            {x.canEdit && <button type="button" onClick={onEdit} className={quiet}><Pencil size={15} strokeWidth={1.7} /> Edit</button>}
            <CloseButton onClose={onClose} />
          </div>

          <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_280px]">
            <div className="min-w-0 space-y-5 p-6">
              <p className="text-[16px] leading-7 text-fg-secondary">{x.description || "No description yet."}</p>

              <div className="flex items-center justify-between">
                <h3 className="text-[18px] font-semibold text-fg">People <span className="ml-1 text-[15px] font-normal text-fg-muted">{x.members.length}</span></h3>
                {x.canEdit && <button type="button" onClick={() => setAdding((v) => !v)} className={quiet}><Plus size={15} strokeWidth={2} /> {adding ? "Done" : "Add person"}</button>}
              </div>

              {adding && (
                <div className="max-h-52 overflow-y-auto rounded-xl border border-line bg-inset/50 p-1.5">
                  {x.available.length === 0 ? <p className="px-3 py-4 text-center text-[15px] text-fg-muted">Everyone is already here.</p> : x.available.map((p) => (
                    <div key={p.id} className="flex items-center gap-3 rounded-lg px-2.5 py-2">
                      <Avatar name={p.name} size={32} />
                      <span className="min-w-0 flex-1"><span className="block truncate text-[15px] text-fg">{p.name}</span><span className="block truncate text-[13px] text-fg-muted">{p.jobTitle || "No position"}</span></span>
                      <button type="button" onClick={() => onAdd(p.id)} className="h-9 rounded-lg border border-line-strong px-3.5 text-[14px] text-fg hover:bg-hover">Add</button>
                    </div>
                  ))}
                </div>
              )}

              {x.members.length === 0 ? (
                <p className="rounded-xl border border-dashed border-line px-4 py-10 text-center text-[15px] text-fg-muted">Nobody is on this team yet.</p>
              ) : (
                <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {x.members.map((m) => (
                    <li key={m.id} className="flex items-center gap-3.5 px-4 py-3">
                      <Avatar name={m.name} size={38} online={m.online} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-[16px] font-medium text-fg">{m.id === meId ? `${m.name} (you)` : m.name}</span>
                          {m.isLead && <span className="flex items-center gap-1 text-[13px] text-olive"><Crown size={13} strokeWidth={1.9} /> Lead</span>}
                        </span>
                        <span className="block truncate text-[14px] text-fg-muted">{m.jobTitle || "No position"}</span>
                      </span>
                      <span className="hidden sm:block"><RoleBadge role={m.role} /></span>
                      {x.canEdit && (!m.isLead || x.canAdmin) && (
                        <button type="button" onClick={() => onRemove(m.id)} title="Remove from team" aria-label={`Remove ${m.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><UserMinus size={16} strokeWidth={1.6} /></button>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <aside className="space-y-6 border-t border-line bg-inset/40 p-6 md:border-l md:border-t-0">
              <section>
                <h3 className="mb-2 text-[14px] text-fg-muted">Team lead</h3>
                {x.members.find((m) => m.isLead) ? (() => { const l = x.members.find((m) => m.isLead)!; return <div className="flex items-center gap-3"><Avatar name={l.name} size={38} /><div><p className="text-[16px] text-fg">{l.name}</p><p className="text-[14px] text-fg-muted">{l.jobTitle || "Lead"}</p></div></div>; })() : <p className="text-[15px] text-clay">This team needs a lead.</p>}
              </section>
              <section>
                <h3 className="mb-2 text-[14px] text-fg-muted">Projects</h3>
                {x.projects.length === 0 ? <p className="text-[15px] text-fg-muted">No projects yet.</p> : (
                  <ul className="space-y-1.5">{x.projects.map((p) => <li key={p.id}><Link href={`/${slug}/projects/${p.id}`} className="block rounded-lg border border-line bg-surface px-3.5 py-2.5 text-[15px] text-fg hover:bg-hover">{p.name}</Link></li>)}</ul>
                )}
              </section>
              <Link href={`/${slug}/tasks?new=1`} className="flex h-11 items-center justify-center rounded-lg bg-fg text-[15px] font-medium text-app hover:opacity-90">Assign a task</Link>
              {x.canAdmin && (
                confirm ? (
                  <div className="space-y-2">
                    <p className="text-[14px] text-fg-secondary">Archive this team? People stay in the workspace.</p>
                    <div className="flex gap-2"><button type="button" onClick={() => setConfirm(false)} className="h-9 flex-1 rounded-lg text-[14px] text-fg-secondary hover:bg-hover">Cancel</button><button type="button" onClick={onArchive} className="h-9 flex-1 rounded-lg bg-danger text-[14px] font-medium text-app hover:opacity-90">Archive</button></div>
                  </div>
                ) : <button type="button" onClick={() => setConfirm(true)} className="flex h-9 items-center gap-2 text-[14px] text-danger hover:underline"><Trash2 size={15} strokeWidth={1.6} /> Archive team</button>
              )}
            </aside>
          </div>
        </>
      )}
    </Modal>
  );
}