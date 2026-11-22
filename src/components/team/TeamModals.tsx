"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Modal, field } from "./teamUi";
import { ROLE_LABEL, type Department, type Invite, type Person, type Team } from "./teamData";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function Header({ title, onClose }: { title: string; onClose: () => void }) {
  return (
    <div className="flex h-12 items-center border-b border-line px-5">
      <h2 className="flex-1 text-[14px] font-medium text-fg">{title}</h2>
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
      >
        <X size={17} strokeWidth={1.6} />
      </button>
    </div>
  );
}

/* ---------------------------------------------------------------
   Invite people
---------------------------------------------------------------- */
export function InviteModal({
  isAdmin,
  teams,
  people,
  invites,
  seatsLeft,
  onClose,
  onSend,
}: {
  isAdmin: boolean;
  teams: Team[];
  people: Person[];
  invites: Invite[];
  seatsLeft: number;
  onClose: () => void;
  onSend: (emails: string[], role: Invite["role"], teamId: string | null) => void;
}) {
  const [text, setText] = useState("");
  const [role, setRole] = useState<Invite["role"]>("EMPLOYEE");
  const [teamId, setTeamId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const parsed = Array.from(new Set(text.split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean)));
  const valid = parsed.filter((e) => EMAIL.test(e));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const bad = parsed.filter((x) => !EMAIL.test(x));
    if (parsed.length === 0) return setError("Enter at least one email address.");
    if (bad.length) return setError(`These do not look like emails: ${bad.join(", ")}`);

    const known = new Set([...people.map((p) => p.email.toLowerCase()), ...invites.map((i) => i.email.toLowerCase())]);
    const dup = valid.filter((x) => known.has(x));
    if (dup.length) return setError(`Already in the workspace or invited: ${dup.join(", ")}`);

    if (valid.length > seatsLeft) {
      return setError(
        seatsLeft === 0
          ? "You have no seats left. Upgrade your plan to invite more people."
          : `You only have ${seatsLeft} seat${seatsLeft === 1 ? "" : "s"} left.`,
      );
    }
    onSend(valid, role, teamId || null);
  };

  return (
    <Modal label="Invite people" onClose={onClose}>
      <Header title="Invite people" onClose={onClose} />
      <form onSubmit={submit} noValidate className="space-y-5 px-5 py-5">
        <div>
          <label htmlFor="inv-emails" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Email addresses
          </label>
          <textarea
            id="inv-emails"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setError(null);
            }}
            rows={3}
            autoFocus
            placeholder="name@company.com, another@company.com"
            className={`${field} resize-none py-2`}
          />
          <p className="mt-1.5 text-[12px] text-fg-muted">
            Separate with commas, spaces or new lines.{valid.length > 0 && ` ${valid.length} ready to send.`}
          </p>
        </div>

        <div>
          <span className="mb-1.5 block text-[12.5px] text-fg-secondary">Role</span>
          <div role="radiogroup" aria-label="Role" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
            {(isAdmin ? (["EMPLOYEE", "MANAGER"] as const) : (["EMPLOYEE"] as const)).map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={role === r}
                onClick={() => setRole(r)}
                className={`h-8 flex-1 rounded-md text-[13px] transition-colors duration-100 ${
                  role === r ? "bg-active text-fg" : "text-fg-muted hover:text-fg"
                }`}
              >
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
          {!isAdmin && (
            <p className="mt-1.5 text-[12px] text-fg-muted">Managers can invite employees. Admins can also invite managers.</p>
          )}
        </div>

        <div>
          <label htmlFor="inv-team" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Add to a team (optional)
          </label>
          <select id="inv-team" value={teamId} onChange={(e) => setTeamId(e.target.value)} className={`${field} h-9`}>
            <option value="">No team yet</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </div>

        <p className="text-[12px] text-fg-muted">
          {seatsLeft} seat{seatsLeft === 1 ? "" : "s"} left on your plan.
        </p>

        {error && (
          <p role="alert" className="text-[12.5px] text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg px-3.5 text-[13.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
          >
            Send invite{valid.length > 1 ? "s" : ""}
          </button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------
   New team
---------------------------------------------------------------- */
export function NewTeamModal({
  departments,
  people,
  teams,
  onClose,
  onCreate,
}: {
  departments: Department[];
  people: Person[];
  teams: Team[];
  onClose: () => void;
  onCreate: (v: { name: string; departmentId: string; description: string; leadId: string | null }) => void;
}) {
  const [name, setName] = useState("");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [description, setDescription] = useState("");
  const [leadId, setLeadId] = useState("");
  const [error, setError] = useState<string | null>(null);

  const leads = people.filter((p) => p.role !== "EMPLOYEE");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setError("Enter a team name of at least 2 characters.");
    if (teams.some((t) => t.departmentId === departmentId && t.name.toLowerCase() === n.toLowerCase())) {
      return setError("This department already has a team with that name.");
    }
    onCreate({ name: n, departmentId, description: description.trim(), leadId: leadId || null });
  };

  return (
    <Modal label="New team" onClose={onClose}>
      <Header title="New team" onClose={onClose} />
      <form onSubmit={submit} noValidate className="space-y-5 px-5 py-5">
        <div>
          <label htmlFor="nt-name" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Team name
          </label>
          <input
            id="nt-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={60}
            autoFocus
            placeholder="e.g. Night shift"
            aria-invalid={!!error}
            className={`${field} h-9 ${error ? "!border-danger" : ""}`}
          />
          {error && (
            <p role="alert" className="mt-1.5 text-[12.5px] text-danger">
              {error}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="nt-dept" className="mb-1.5 block text-[12.5px] text-fg-secondary">
              Department
            </label>
            <select id="nt-dept" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={`${field} h-9`}>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="nt-lead" className="mb-1.5 block text-[12.5px] text-fg-secondary">
              Lead (optional)
            </label>
            <select id="nt-lead" value={leadId} onChange={(e) => setLeadId(e.target.value)} className={`${field} h-9`}>
              <option value="">No lead yet</option>
              {leads.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label htmlFor="nt-desc" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            What does this team do?
          </label>
          <textarea
            id="nt-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={200}
            className={`${field} resize-none py-2`}
          />
        </div>

        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-9 rounded-lg px-3.5 text-[13.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="h-9 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
          >
            Create team
          </button>
        </div>
      </form>
    </Modal>
  );
}