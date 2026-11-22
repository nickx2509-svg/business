"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckSquare, MessageSquare } from "lucide-react";
import { Avatar, CloseButton, Modal, RoleBadge, SectionTitle, field } from "./teamUi";
import { ROLE_LABEL, type Department, type Person, type Role, type Team } from "./teamData";

type Props = {
  slug: string;
  person: Person;
  teams: Team[];
  dept?: Department;
  isYou: boolean;
  isAdmin: boolean;
  lastAdmin: boolean;
  onClose: () => void;
  onOpenTeam: (id: string) => void;
  onChangeRole: (role: Role) => void;
  onChangeTitle: (title: string) => void;
  onDeactivate: () => void;
};

const ROLES: Role[] = ["ADMIN", "MANAGER", "EMPLOYEE"];

export default function PersonPanel({
  slug,
  person,
  teams,
  dept,
  isYou,
  isAdmin,
  lastAdmin,
  onClose,
  onOpenTeam,
  onChangeRole,
  onChangeTitle,
  onDeactivate,
}: Props) {
  const [confirm, setConfirm] = useState(false);
  const [title, setTitle] = useState(person.title);
  const projects = Array.from(new Set(teams.flatMap((t) => t.projects.map((p) => p.name))));
  const roleLocked = isYou || lastAdmin;

  const saveTitle = () => {
    const t = title.trim();
    if (t && t !== person.title) onChangeTitle(t);
    else setTitle(person.title);
  };

  return (
    <Modal label={person.name} onClose={onClose} size="md">
      <div className="flex shrink-0 items-start gap-3.5 border-b border-line px-5 py-4">
        <Avatar name={person.name} size={52} online={person.online} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[18px] font-semibold tracking-tight text-fg">
            {person.name}
            {isYou && <span className="ml-1.5 text-[13px] font-normal text-fg-muted">(you)</span>}
          </h2>
          <p className="truncate text-[13px] text-fg-muted">{person.title}</p>
          <div className="mt-1.5 flex items-center gap-2">
            <RoleBadge role={person.role} />
            <span className="text-[12px] text-fg-muted">{person.online ? "Online now" : person.lastActive}</span>
          </div>
        </div>
        <CloseButton onClose={onClose} />
      </div>

      <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-5 py-5">
        {!isYou && (
          <div className="flex gap-2">
            <Link href={`/${slug}/messenger`} className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg border border-line-strong text-[13.5px] text-fg transition-colors duration-100 hover:bg-hover">
              <MessageSquare size={15} strokeWidth={1.6} /> Message
            </Link>
            <Link href={`/${slug}/tasks?new=1`} className="flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-fg text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
              <CheckSquare size={15} strokeWidth={1.8} /> Assign task
            </Link>
          </div>
        )}

        <dl className="grid grid-cols-3 overflow-hidden rounded-xl border border-line">
          {[
            { k: "Open", v: person.open, bad: false },
            { k: "Overdue", v: person.overdue, bad: person.overdue > 0 },
            { k: "Verified (30d)", v: person.verified30, bad: false },
          ].map((s, i) => (
            <div key={s.k} className={`px-3 py-2.5 ${i > 0 ? "border-l border-line" : ""}`}>
              <dt className="text-[11px] text-fg-muted">{s.k}</dt>
              <dd className={`tabular mt-0.5 text-[20px] font-semibold ${s.bad ? "text-danger" : "text-fg"}`}>{s.v}</dd>
            </div>
          ))}
        </dl>

        <section>
          <SectionTitle>Details</SectionTitle>
          <dl className="divide-y divide-line rounded-xl border border-line">
            <div className="flex items-center gap-3 px-3.5 py-2.5">
              <dt className="w-24 shrink-0 text-[12.5px] text-fg-muted">Position</dt>
              <dd className="min-w-0 flex-1">
                {isAdmin ? (
                  <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    onBlur={saveTitle}
                    onKeyDown={(e) => e.key === "Enter" && (e.currentTarget.blur(), undefined)}
                    maxLength={60}
                    aria-label="Position"
                    className={`${field} h-8`}
                  />
                ) : (
                  <span className="text-[13.5px] text-fg">{person.title}</span>
                )}
              </dd>
            </div>
            {[
              { k: "Email", v: person.email },
              { k: "Department", v: dept?.name ?? "None" },
              { k: "Joined", v: person.joined },
            ].map((d) => (
              <div key={d.k} className="flex items-center gap-3 px-3.5 py-2.5">
                <dt className="w-24 shrink-0 text-[12.5px] text-fg-muted">{d.k}</dt>
                <dd className="min-w-0 flex-1 truncate text-[13.5px] text-fg">{d.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section>
          <SectionTitle>Access role</SectionTitle>
          {isAdmin ? (
            <>
              <div role="radiogroup" aria-label="Role" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
                {ROLES.map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="radio"
                    aria-checked={person.role === r}
                    disabled={roleLocked}
                    onClick={() => onChangeRole(r)}
                    className={`h-8 flex-1 rounded-md text-[13px] transition-colors duration-100 disabled:cursor-not-allowed ${
                      person.role === r ? "bg-active text-fg" : "text-fg-muted hover:text-fg disabled:hover:text-fg-muted"
                    }`}
                  >
                    {ROLE_LABEL[r]}
                  </button>
                ))}
              </div>
              {roleLocked && (
                <p className="mt-2 text-[12px] text-fg-muted">
                  {isYou ? "You cannot change your own role." : "This is the only admin. Make someone else an admin first."}
                </p>
              )}
            </>
          ) : (
            <p className="text-[13.5px] text-fg-secondary">{ROLE_LABEL[person.role]}. Only admins can change roles.</p>
          )}
        </section>

        <section>
          <SectionTitle>Teams</SectionTitle>
          {teams.length === 0 ? (
            <p className="rounded-lg border border-dashed border-line px-4 py-5 text-center text-[13px] text-fg-muted">Not in a team yet.</p>
          ) : (
            <ul className="divide-y divide-line rounded-xl border border-line">
              {teams.map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => onOpenTeam(t.id)} className="flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors duration-100 hover:bg-hover">
                    <span className="min-w-0 flex-1 truncate text-[13.5px] text-fg">{t.name}</span>
                    {t.leadId === person.id && <span className="rounded-md bg-active px-1.5 py-0.5 text-[10.5px] text-fg-secondary">Lead</span>}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <SectionTitle>Projects</SectionTitle>
          {projects.length === 0 ? (
            <p className="text-[13px] text-fg-muted">No projects through their teams.</p>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {projects.map((p) => (
                <span key={p} className="rounded-md bg-active px-2 py-1 text-[12px] text-fg-secondary">{p}</span>
              ))}
            </div>
          )}
        </section>
      </div>

      {isAdmin && !isYou && (
        <div className="shrink-0 border-t border-line px-5 py-3.5">
          {confirm ? (
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 text-[12.5px] text-fg-secondary">Remove {person.name.split(" ")[0]}&rsquo;s access? Their history is kept.</p>
              <button type="button" onClick={() => setConfirm(false)} className="h-8 rounded-lg px-3 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg">
                Cancel
              </button>
              <button type="button" onClick={onDeactivate} className="h-8 rounded-lg bg-danger px-3.5 text-[13px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
                Deactivate
              </button>
            </div>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className="h-8 rounded-lg px-2.5 text-[13px] text-danger transition-colors duration-100 hover:bg-danger-soft">
              Deactivate person
            </button>
          )}
        </div>
      )}
    </Modal>
  );
}