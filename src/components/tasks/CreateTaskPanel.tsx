"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import {
  PEOPLE,
  PRIORITY_LABEL,
  PRIORITY_ORDER,
  PROJECTS,
  PROOF_LABEL,
  type Priority,
  type ProofType,
  type Task,
} from "./tasksData";

type Props = {
  userName: string;
  role: string | null | undefined;
  nextKey: number;
  onClose: () => void;
  onCreate: (task: Task) => void;
};

const field =
  "w-full rounded-lg border border-line-strong bg-surface px-3 text-[13.5px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-fg-muted";

function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-0.5 rounded-lg bg-inset p-0.5">
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`h-7 flex-1 rounded-md px-2 text-[12.5px] transition-colors duration-100 ${
            value === o.id ? "bg-active text-fg" : "text-fg-muted hover:text-fg"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

export default function CreateTaskPanel({ userName, role, nextKey, onClose, onCreate }: Props) {
  const isEmployee = role === "EMPLOYEE";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState(userName);
  const [project, setProject] = useState("No project");
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [due, setDue] = useState("");
  const [proofOn, setProofOn] = useState(false);
  const [proofType, setProofType] = useState<ProofType>("IMAGE");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const selfAssigned = assignee === userName;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    if (t.length < 2) {
      setError("Enter a title of at least 2 characters.");
      return;
    }

    let dueIn: number | null = null;
    if (due) {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      dueIn = Math.round((new Date(`${due}T00:00:00`).getTime() - start.getTime()) / 86400000);
    }

    onCreate({
      id: `t-${Date.now()}`,
      key: `ARG-${nextKey}`,
      title: t,
      description: description.trim() || undefined,
      status: "QUEUED",
      priority,
      assignee,
      project,
      dueIn,
      proof: proofOn ? proofType : null,
    });
  };

  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} aria-hidden="true" />

      <aside
        role="dialog"
        aria-label="Create task"
        className="absolute inset-y-0 right-0 flex w-full max-w-[460px] flex-col border-l border-line bg-raised"
      >
        <div className="flex h-[52px] shrink-0 items-center gap-2 border-b border-line px-5">
          <h2 className="flex-1 text-[14px] font-medium text-fg">New task</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            <X size={17} strokeWidth={1.6} />
          </button>
        </div>

        <form onSubmit={submit} noValidate className="flex min-h-0 flex-1 flex-col">
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-5">
            <div>
              <label htmlFor="t-title" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                Title
              </label>
              <input
                id="t-title"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  setError(null);
                }}
                maxLength={120}
                autoFocus
                placeholder="What needs to be done?"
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
              <label htmlFor="t-desc" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                Description
              </label>
              <textarea
                id="t-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                maxLength={2000}
                placeholder="Add details, steps or a checklist"
                className={`${field} resize-none py-2`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="t-assignee" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                  Assignee
                </label>
                <select
                  id="t-assignee"
                  value={assignee}
                  onChange={(e) => setAssignee(e.target.value)}
                  disabled={isEmployee}
                  className={`${field} h-9 disabled:opacity-60`}
                >
                  <option value={userName}>{userName} (you)</option>
                  {!isEmployee && PEOPLE.map((p) => <option key={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="t-project" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                  Project
                </label>
                <select
                  id="t-project"
                  value={project}
                  onChange={(e) => setProject(e.target.value)}
                  className={`${field} h-9`}
                >
                  {PROJECTS.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <span className="mb-1.5 block text-[12.5px] text-fg-secondary">Priority</span>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  aria-label="Priority"
                  className={`${field} h-9`}
                >
                  {PRIORITY_ORDER.map((p) => (
                    <option key={p} value={p}>
                      {PRIORITY_LABEL[p]}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="t-due" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                  Due date
                </label>
                <input
                  id="t-due"
                  type="date"
                  value={due}
                  onChange={(e) => setDue(e.target.value)}
                  className={`${field} h-9`}
                />
              </div>
            </div>

            <div className="rounded-lg border border-line p-3.5">
              <button
                type="button"
                role="switch"
                aria-checked={proofOn}
                onClick={() => setProofOn((v) => !v)}
                className="flex w-full items-center gap-3 text-left"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-[13.5px] text-fg">Proof required</span>
                  <span className="block text-[12px] text-fg-muted">
                    The assignee must submit evidence before this task can be completed.
                  </span>
                </span>
                <span
                  aria-hidden="true"
                  className={`relative h-5 w-9 shrink-0 rounded-full transition-colors duration-150 ${
                    proofOn ? "bg-fg" : "bg-active"
                  }`}
                >
                  <span
                    className={`absolute top-0.5 h-4 w-4 rounded-full transition-all duration-150 ${
                      proofOn ? "left-[18px] bg-app" : "left-0.5 bg-fg-muted"
                    }`}
                  />
                </span>
              </button>

              {proofOn && (
                <div className="mt-3">
                  <Seg
                    label="Proof type"
                    value={proofType}
                    onChange={setProofType}
                    options={(Object.keys(PROOF_LABEL) as ProofType[]).map((k) => ({
                      id: k,
                      label: PROOF_LABEL[k],
                    }))}
                  />
                  <p className="mt-2 text-[12px] text-fg-muted">
                    {selfAssigned
                      ? "Self-assigned tasks skip the verification step."
                      : "A manager or admin will verify the proof."}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div className="flex shrink-0 items-center justify-end gap-2 border-t border-line px-5 py-3.5">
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
              Create task
            </button>
          </div>
        </form>
      </aside>
    </div>
  );
}