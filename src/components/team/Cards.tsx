"use client";

import { Building2 } from "lucide-react";
import { AvatarStack, initial } from "./teamUi";
import type { Person, Team } from "./teamData";

export type TeamStatusKey = "active" | "quiet" | "behind" | "nolead" | "empty";

export const STATUS_UI: Record<TeamStatusKey, { label: string; cls: string; dot: string }> = {
  active: { label: "Active", cls: "bg-success-soft text-success", dot: "bg-success" },
  quiet: { label: "Quiet", cls: "bg-st-closed-soft text-st-closed", dot: "bg-st-closed" },
  behind: { label: "Behind", cls: "bg-danger-soft text-danger", dot: "bg-danger" },
  nolead: { label: "Needs lead", cls: "bg-warning-soft text-warning", dot: "bg-warning" },
  empty: { label: "Empty", cls: "bg-st-closed-soft text-st-closed", dot: "bg-st-closed" },
};

export function teamStatus(team: Team, members: Person[]): TeamStatusKey {
  if (members.length === 0) return "empty";
  if (!team.leadId) return "nolead";
  if (members.some((m) => m.overdue > 0)) return "behind";
  return members.some((m) => m.online) ? "active" : "quiet";
}

export function StatusPill({ status }: { status: TeamStatusKey }) {
  const s = STATUS_UI[status];
  return (
    <span className={`inline-flex h-6 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 text-[12px] font-medium ${s.cls}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  );
}

export function TeamCard({
  team,
  deptName,
  lead,
  members,
  onOpen,
}: {
  team: Team;
  deptName: string;
  lead?: Person;
  members: Person[];
  onOpen: () => void;
}) {
  const open = members.reduce((n, m) => n + m.open, 0);
  const late = members.reduce((n, m) => n + m.overdue, 0);
  const online = members.filter((m) => m.online).length;
  const max = Math.max(...members.map((m) => m.open), 1);
  const status = teamStatus(team, members);

  return (
    <button
      type="button"
      onClick={onOpen}
      className="flex w-full flex-col rounded-2xl border border-line bg-surface p-5 text-left transition-colors duration-100 hover:border-line-strong hover:bg-hover"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-active text-[16px] font-semibold text-fg">
          {initial(team.name)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold text-fg">{team.name}</span>
          <span className="mt-0.5 flex items-center gap-1 text-[12px] text-fg-muted">
            <Building2 size={12} strokeWidth={1.6} /> {deptName}
          </span>
        </span>
        <StatusPill status={status} />
      </div>

      <p className="mt-3 line-clamp-2 min-h-[40px] text-[13px] leading-5 text-fg-secondary">{team.description}</p>

      {/* Workload by member */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11.5px] text-fg-muted">
          <span>Workload by member</span>
          <span>{online} of {members.length} online</span>
        </div>
        {members.length === 0 ? (
          <div className="flex h-9 items-center text-[12px] text-fg-disabled">No one here yet</div>
        ) : (
          <div className="flex h-9 items-end gap-1">
            {members.map((m) => (
              <span
                key={m.id}
                title={`${m.name}: ${m.open} open`}
                style={{ height: `${Math.max(14, (m.open / max) * 100)}%` }}
                className={`w-full max-w-[26px] rounded-sm ${m.online ? "bg-fg-secondary" : "bg-line-strong"}`}
              />
            ))}
          </div>
        )}
      </div>

      <div className="mt-4 flex min-h-[24px] flex-wrap gap-1.5">
        {team.projects.length === 0 ? (
          <span className="text-[12px] text-fg-muted">No projects yet</span>
        ) : (
          <>
            {team.projects.slice(0, 2).map((p) => (
              <span key={p.name} className="rounded-md bg-active px-2 py-0.5 text-[11.5px] text-fg-secondary">
                {p.name}
              </span>
            ))}
            {team.projects.length > 2 && (
              <span className="px-1 py-0.5 text-[11.5px] text-fg-muted">+{team.projects.length - 2}</span>
            )}
          </>
        )}
      </div>

      <div className="mt-4 flex items-center gap-3 border-t border-line pt-3.5">
        <AvatarStack names={members.map((m) => m.name)} />
        <span className="min-w-0 flex-1 truncate text-[12px] text-fg-muted">
          {lead ? `Lead: ${lead.name.split(" ")[0]}` : "No lead"}
        </span>
        <span className="tabular text-[12.5px] text-fg-secondary">{open} open</span>
        {late > 0 && <span className="tabular text-[12.5px] text-danger">{late} late</span>}
      </div>
    </button>
  );
}