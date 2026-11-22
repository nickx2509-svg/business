"use client";

import { useState } from "react";
import Link from "next/link";
import { Building2, CheckSquare, Crown, Plus, Trash2, UserMinus } from "lucide-react";
import { Avatar, CloseButton, Modal, RoleBadge, SectionTitle, initial } from "./teamUi";
import { StatusPill, teamStatus } from "./Cards";
import type { Department, Person, Team } from "./teamData";

type Props = {
  slug: string;
  team: Team;
  dept?: Department;
  people: Person[];
  canEdit: boolean;
  isAdmin: boolean;
  onClose: () => void;
  onOpenPerson: (id: string) => void;
  onAdd: (personId: string) => void;
  onRemove: (personId: string) => void;
  onSetLead: (personId: string) => void;
  onDelete: () => void;
};

const iconBtn =
  "flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg";

export default function TeamPanel({
  slug,
  team,
  dept,
  people,
  canEdit,
  isAdmin,
  onClose,
  onOpenPerson,
  onAdd,
  onRemove,
  onSetLead,
  onDelete,
}: Props) {
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(false);

  const members = team.memberIds
    .map((id) => people.find((p) => p.id === id))
    .filter((p): p is Person => !!p)
    .sort((a, b) => (a.id === team.leadId ? -1 : b.id === team.leadId ? 1 : a.name.localeCompare(b.name)));
  const available = people.filter((p) => !team.memberIds.includes(p.id));
  const lead = people.find((p) => p.id === team.leadId);

  const open = members.reduce((n, m) => n + m.open, 0);
  const overdue = members.reduce((n, m) => n + m.overdue, 0);
  const verified = members.reduce((n, m) => n + m.verified30, 0);

  const stats = [
    { k: "People", v: String(members.length), bad: false },
    { k: "Open tasks", v: String(open), bad: false },
    { k: "Overdue", v: String(overdue), bad: overdue > 0 },
    { k: "On time", v: team.onTime ? `${team.onTime}%` : "–", bad: false },
  ];

  return (
    <Modal label={team.name} onClose={onClose} size="lg">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-3.5 border-b border-line px-5 py-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-active text-[18px] font-semibold text-fg">
          {initial(team.name)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2.5">
            <h2 className="truncate text-[18px] font-semibold tracking-tight text-fg">{team.name}</h2>
            <StatusPill status={teamStatus(team, members)} />
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-fg-muted">
            <Building2 size={13} strokeWidth={1.6} /> {dept?.name ?? "No department"}
          </p>
        </div>
        <CloseButton onClose={onClose} />
      </div>

      {/* Body */}
      <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="min-w-0 space-y-6 p-5">
          <p className="text-[13.5px] leading-6 text-fg-secondary">{team.description}</p>

          <dl className="grid grid-cols-4 overflow-hidden rounded-xl border border-line">
            {stats.map((s, i) => (
              <div key={s.k} className={`px-3 py-2.5 ${i > 0 ? "border-l border-line" : ""}`}>
                <dt className="text-[11px] text-fg-muted">{s.k}</dt>
                <dd className={`tabular mt-0.5 text-[18px] font-semibold ${s.bad ? "text-danger" : "text-fg"}`}>{s.v}</dd>
              </div>
            ))}
          </dl>

          <section>
            <SectionTitle
              right={
                canEdit && (
                  <button
                    type="button"
                    onClick={() => setAdding((v) => !v)}
                    className="flex h-7 items-center gap-1 rounded-lg px-2 text-[12.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
                  >
                    <Plus size={13} strokeWidth={2} /> {adding ? "Done" : "Add member"}
                  </button>
                )
              }
            >
              Members
            </SectionTitle>

            {adding && (
              <div className="mb-3 rounded-lg border border-line bg-inset/50 p-1.5">
                {available.length === 0 ? (
                  <p className="px-2 py-3 text-center text-[12.5px] text-fg-muted">Everyone is already in this team.</p>
                ) : (
                  available.map((p) => (
                    <div key={p.id} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
                      <Avatar name={p.name} size={26} />
                      <span className="min-w-0 flex-1 truncate text-[13px] text-fg">{p.name}</span>
                      <button
                        type="button"
                        onClick={() => onAdd(p.id)}
                        className="h-7 rounded-lg border border-line-strong px-2.5 text-[12.5px] text-fg transition-colors duration-100 hover:bg-hover"
                      >
                        Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}

            {members.length === 0 ? (
              <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-[13px] text-fg-muted">
                No members yet.{canEdit ? " Use Add member to build this team." : ""}
              </p>
            ) : (
              <ul className="divide-y divide-line rounded-xl border border-line">
                {members.map((m) => {
                  const isLead = m.id === team.leadId;
                  return (
                    <li key={m.id} className="flex items-center gap-3 px-3 py-2.5">
                      <button
                        type="button"
                        onClick={() => onOpenPerson(m.id)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <Avatar name={m.name} size={32} online={m.online} />
                        <span className="min-w-0 flex-1">
                          <span className="flex items-center gap-1.5">
                            <span className="truncate text-[13.5px] font-medium text-fg">{m.name}</span>
                            {isLead && (
                              <span className="flex items-center gap-1 rounded-md bg-active px-1.5 py-0.5 text-[10.5px] text-fg-secondary">
                                <Crown size={10} strokeWidth={2} /> Lead
                              </span>
                            )}
                          </span>
                          <span className="block truncate text-[12px] text-fg-muted">{m.title}</span>
                        </span>
                      </button>
                      <RoleBadge role={m.role} />
                      <span className="tabular hidden w-14 text-right text-[12.5px] text-fg-secondary sm:block">{m.open} open</span>
                      {canEdit && (
                        <span className="flex items-center">
                          {!isLead && m.role !== "EMPLOYEE" && (
                            <button type="button" onClick={() => onSetLead(m.id)} title="Make lead" aria-label={`Make ${m.name} the lead`} className={iconBtn}>
                              <Crown size={14} strokeWidth={1.6} />
                            </button>
                          )}
                          <button type="button" onClick={() => onRemove(m.id)} title="Remove from team" aria-label={`Remove ${m.name} from team`} className={iconBtn}>
                            <UserMinus size={14} strokeWidth={1.6} />
                          </button>
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>

        {/* Side column */}
        <aside className="space-y-6 border-t border-line bg-inset/40 p-5 md:border-l md:border-t-0">
          <section>
            <SectionTitle>Reports to</SectionTitle>
            {lead ? (
              <button type="button" onClick={() => onOpenPerson(lead.id)} className="flex w-full items-center gap-2.5 text-left">
                <Avatar name={lead.name} size={32} online={lead.online} />
                <span className="min-w-0">
                  <span className="block truncate text-[13.5px] text-fg">{lead.name}</span>
                  <span className="block truncate text-[12px] text-fg-muted">Team lead</span>
                </span>
              </button>
            ) : (
              <p className="text-[13px] text-fg-muted">No lead yet.{canEdit ? " Crown a manager in the member list." : ""}</p>
            )}
          </section>

          <section>
            <SectionTitle>Projects</SectionTitle>
            {team.projects.length === 0 ? (
              <p className="text-[13px] text-fg-muted">No projects yet.</p>
            ) : (
              <ul className="space-y-3">
                {team.projects.map((p) => {
                  const pct = Math.round((p.done / p.total) * 100);
                  return (
                    <li key={p.name}>
                      <div className="flex items-center gap-2">
                        <span className="flex-1 truncate text-[13px] text-fg">{p.name}</span>
                        <span className="tabular text-[12px] text-fg-muted">{p.done}/{p.total}</span>
                      </div>
                      <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-active">
                        <div className="h-full rounded-full bg-st-verified" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1 text-[11.5px] text-fg-muted">{p.due}</p>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <p className="text-[12px] text-fg-muted">{verified} tasks verified in the last 30 days.</p>
        </aside>
      </div>

      {/* Footer */}
      <div className="shrink-0 border-t border-line px-5 py-3.5">
        {confirm ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="min-w-0 flex-1 text-[12.5px] text-fg-secondary">Delete this team? People stay in the workspace.</p>
            <button type="button" onClick={() => setConfirm(false)} className="h-8 rounded-lg px-3 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg">
              Cancel
            </button>
            <button type="button" onClick={onDelete} className="h-8 rounded-lg bg-danger px-3.5 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
              Delete team
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            {isAdmin && (
              <button type="button" onClick={() => setConfirm(true)} className="flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] text-danger transition-colors duration-100 hover:bg-danger-soft">
                <Trash2 size={14} strokeWidth={1.6} /> Delete team
              </button>
            )}
            <span className="flex-1" />
            <Link href={`/${slug}/tasks?new=1`} className="flex h-8 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
              <CheckSquare size={14} strokeWidth={1.8} /> Assign task
            </Link>
          </div>
        )}
      </div>
    </Modal>
  );
}