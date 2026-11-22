"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Modal, field } from "../team/teamUi";
import type { Department, Person } from "../team/teamData";

type Props = {
  mode: "create" | "edit";
  initial?: Department;
  people: Person[];
  existing: Department[];
  onClose: () => void;
  onSave: (v: { name: string; description: string; headId: string }) => void;
};

export function DepartmentFormModal({ mode, initial, people, existing, onClose, onSave }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [headId, setHeadId] = useState(initial?.headId ?? "");
  const [error, setError] = useState<string | null>(null);

  const heads = people.filter((p) => p.role !== "EMPLOYEE");

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setError("Enter a name of at least 2 characters.");
    if (existing.some((d) => d.id !== initial?.id && d.name.toLowerCase() === n.toLowerCase())) {
      return setError("A department with this name already exists.");
    }
    onSave({ name: n, description: description.trim(), headId });
  };

  return (
    <Modal label={mode === "create" ? "New department" : "Edit department"} onClose={onClose}>
      <div className="flex h-12 items-center border-b border-line px-5">
        <h2 className="flex-1 text-[14px] font-medium text-fg">
          {mode === "create" ? "New department" : "Edit department"}
        </h2>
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
          <label htmlFor="dp-name" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Department name
          </label>
          <input
            id="dp-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            maxLength={50}
            autoFocus
            placeholder="e.g. Logistics"
            aria-invalid={!!error}
            className={`${field} h-9 ${error ? "!border-danger" : ""}`}
          />
          {error && (
            <p role="alert" className="mt-1.5 text-[12.5px] text-danger">
              {error}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dp-desc" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            What does this department do?
          </label>
          <textarea
            id="dp-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            maxLength={200}
            className={`${field} resize-none py-2`}
          />
        </div>

        <div>
          <label htmlFor="dp-head" className="mb-1.5 block text-[12.5px] text-fg-secondary">
            Department head (optional)
          </label>
          <select id="dp-head" value={headId} onChange={(e) => setHeadId(e.target.value)} className={`${field} h-9`}>
            <option value="">No head yet</option>
            {heads.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-[12px] text-fg-muted">
            The head joins this department if they are not already in it. Only admins and managers can lead.
          </p>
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
            {mode === "create" ? "Create department" : "Save changes"}
          </button>
        </div>
      </form>
    </Modal>
  );
}