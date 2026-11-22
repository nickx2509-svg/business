"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Modal, field } from "../team/teamUi";
import { PEOPLE, TEAMS } from "../team/teamData";
import type { Project, Visibility } from "./projectsData";

type Props = {
  userId: string;
  existing: Project[];
  onClose: () => void;
  onCreate: (v: {
    name: string;
    key: string;
    description: string;
    ownerId: string;
    teamIds: string[];
    startOff: number;
    dueOff: number;
    visibility: Visibility;
  }) => void;
};

const dayDiff = (iso: string) => {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  return Math.round((new Date(`${iso}T00:00:00`).getTime() - start.getTime()) / 86400000);
};

const makeKey = (name: string) => {
  const letters = name.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return letters.slice(0, 3) || "PRJ";
};

export default function NewProjectModal({ userId, existing, onClose, onCreate }: Props) {
  const owners = PEOPLE.filter((p) => p.role !== "EMPLOYEE");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [ownerId, setOwnerId] = useState(owners.some((o) => o.id === userId) ? userId : owners[0]?.id ?? "");
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [start, setStart] = useState("");
  const [due, setDue] = useState("");
  const [visibility, setVisibility] = useState<Visibility>("COMPANY");
  const [error, setError] = useState<string | null>(null);

  const toggleTeam = (id: string) =>
    setTeamIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setError("Enter a project name of at least 2 characters.");
    if (existing.some((p) => p.name.toLowerCase() === n.toLowerCase())) {
      return setError("A project with this name already exists.");
    }
    if (!due) return setError("Choose a due date.");
    const startOff = start ? dayDiff(start) : 0;
    const dueOff = dayDiff(due);
    if (dueOff <= startOff) return setError("The due date must be after the start date.");

    onCreate({
      name: n,
      key: makeKey(n),
      description: description.trim() || "No description yet.",
      ownerId,
      teamIds,
      startOff,
      dueOff,
      visibility,
    });
  };

  return (
    <Modal label="New project" onClose={onClose}>
      <div className="flex h-12 items-center border-b border-line px-5">
        <h2 className="flex-1 text-[14px] font-medium text-fg">New project</h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
        >
          <X size={17} strokeWidth={1.6} />
        </button>
      </div>

      <form onSubmit={submit} noValidate className="space-y-5 px-5 py-5">
        <div>
          <label htmlFor="pr-name" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Project name
          </label>
          <input
            id="pr-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={60}
            autoFocus
            placeholder="e.g. Warehouse move"
            className={`${field} h-9`}
          />
        </div>

        <div>
          <label htmlFor="pr-desc" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            What is this project for?
          </label>
          <textarea
            id="pr-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={300}
            className={`${field} resize-none py-2`}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="pr-start" className="mb-1.5 block text-[12.5px] text-fg-secondary">
              Start date
            </label>
            <input id="pr-start" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={`${field} h-9`} />
          </div>
          <div>
            <label htmlFor="pr-due" className="mb-1.5 block text-[12.5px] text-fg-secondary">
              Due date
            </label>
            <input
              id="pr-due"
              type="date"
              value={due}
              onChange={(e) => {
                setDue(e.target.value);
                setError(null);
              }}
              className={`${field} h-9`}
            />
          </div>
        </div>

        <div>
          <label htmlFor="pr-owner" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Owner
          </label>
          <select id="pr-owner" value={ownerId} onChange={(e) => setOwnerId(e.target.value)} className={`${field} h-9`}>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.id === userId ? "You" : o.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="mb-1.5 block text-[12.5px] text-fg-secondary">Teams working on it</span>
          <div className="flex flex-wrap gap-1.5">
            {TEAMS.map((t) => {
              const on = teamIds.includes(t.id);
              return (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={on}
                  onClick={() => toggleTeam(t.id)}
                  className={`h-7 rounded-md border px-2.5 text-[12.5px] transition-colors duration-100 ${
                    on ? "border-fg bg-active text-fg" : "border-line text-fg-muted hover:text-fg"
                  }`}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="mb-1.5 block text-[12.5px] text-fg-secondary">Who can see it</span>
          <div role="radiogroup" aria-label="Visibility" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
            {([
              { id: "COMPANY", label: "Everyone in the company" },
              { id: "PRIVATE", label: "Only members" },
            ] as const).map((o) => (
              <button
                key={o.id}
                type="button"
                role="radio"
                aria-checked={visibility === o.id}
                onClick={() => setVisibility(o.id)}
                className={`h-8 flex-1 rounded-md text-[13px] transition-colors duration-100 ${
                  visibility === o.id ? "bg-active text-fg" : "text-fg-muted hover:text-fg"
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p role="alert" className="text-[12.5px] text-danger">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-9 rounded-lg px-3.5 text-[13.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg">
            Cancel
          </button>
          <button type="submit" className="h-9 rounded-lg bg-fg px-4 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90">
            Create project
          </button>
        </div>
      </form>
    </Modal>
  );
}