"use client";

import { useEffect, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  ChevronsUp,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Mic,
  Minus,
  Paperclip,
  Type,
  UploadCloud,
  X,
} from "lucide-react";
import StatusBadge from "./StatusBadge";
import { ago, applyAction, getActions, isSelfAssigned, type Action, type Actor } from "./taskFlow";
import {
  PRIORITY_LABEL,
  PROOF_LABEL,
  type Priority,
  type ProofFile,
  type ProofKind,
  type Status,
  type Task,
} from "./tasksData";

type Props = {
  task: Task;
  actor: Actor;
  onClose: () => void;
  onChange: (t: Task) => void;
};

const MAX_FILES = 5;
const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPT = "image/*,application/pdf,audio/*,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv";
const DOC_EXT = /\.(doc|docx|xls|xlsx|ppt|pptx|txt|csv)$/i;

const KIND_ICON: Record<ProofKind, typeof ImageIcon> = {
  IMAGE: ImageIcon,
  PDF: FileText,
  DOC: FileText,
  AUDIO: Mic,
  TEXT: Type,
};

const PRIORITY_ICON: Record<Priority, { icon: typeof Minus; cls: string }> = {
  URGENT: { icon: ChevronsUp, cls: "text-danger" },
  HIGH: { icon: ChevronUp, cls: "text-warning" },
  MEDIUM: { icon: Minus, cls: "text-fg-muted" },
  LOW: { icon: ChevronDown, cls: "text-fg-muted" },
};

type StepKey = "queued" | "committed" | "focus" | "proof" | "review" | "done";
const STEP_LABEL: Record<StepKey, string> = {
  queued: "Queued",
  committed: "Committed",
  focus: "In focus",
  proof: "Proof",
  review: "Review",
  done: "Done",
};
const STEP_OF: Record<Status, StepKey> = {
  QUEUED: "queued",
  COMMITTED: "committed",
  IN_FOCUS: "focus",
  PROOF_REQUIRED: "proof",
  AWAITING_VERIFICATION: "review",
  REJECTED: "focus",
  VERIFIED: "done",
  CLOSED: "done",
};

const fmtSize = (b: number) =>
  b < 1024 ? `${b} B` : b < 1048576 ? `${Math.round(b / 1024)} KB` : `${(b / 1048576).toFixed(1)} MB`;

function kindOf(f: File): ProofKind | null {
  if (f.type.startsWith("image/")) return "IMAGE";
  if (f.type === "application/pdf") return "PDF";
  if (f.type.startsWith("audio/")) return "AUDIO";
  if (DOC_EXT.test(f.name)) return "DOC";
  return null;
}

function dueText(dueIn: number | null) {
  if (dueIn === null) return { date: "No date", rel: "", over: false };
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + dueIn);
  const date = new Intl.DateTimeFormat(undefined, { weekday: "short", day: "numeric", month: "short" }).format(d);
  const rel =
    dueIn === 0 ? "Today" : dueIn === 1 ? "Tomorrow" : dueIn < 0 ? `${-dueIn} ${-dueIn === 1 ? "day" : "days"} overdue` : `in ${dueIn} days`;
  return { date, rel, over: dueIn < 0 };
}

const Avatar = ({ name, size = 22 }: { name: string; size?: number }) => (
  <span
    style={{ width: size, height: size }}
    className="flex shrink-0 items-center justify-center rounded-full bg-active text-[10.5px] font-medium text-fg"
  >
    {(Array.from(name.trim())[0] ?? "?").toUpperCase()}
  </span>
);

function Prop({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 py-2">
      <span className="w-[86px] shrink-0 pt-0.5 text-[12.5px] text-fg-muted">{label}</span>
      <div className="min-w-0 flex-1 text-[13px] text-fg">{children}</div>
    </div>
  );
}

function Stepper({ task }: { task: Task }) {
  const steps = (["queued", "committed", "focus", "proof", "review", "done"] as StepKey[]).filter(
    (s) => (s !== "proof" || task.proof) && (s !== "review" || !isSelfAssigned(task)),
  );
  const current = Math.max(0, steps.indexOf(STEP_OF[task.status]));
  const finished = task.status === "VERIFIED" || task.status === "CLOSED";

  return (
    <ol className="flex items-center" aria-label="Progress">
      {steps.map((s, i) => {
        const done = finished || i < current;
        const here = !finished && i === current;
        return (
          <li key={s} className="flex flex-1 items-center last:flex-none">
            <span className="flex flex-col items-center gap-1.5">
              <span
                className={`flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
                  done
                    ? "border-fg bg-fg text-app"
                    : here
                      ? "border-fg text-fg ring-2 ring-fg/20"
                      : "border-line-strong text-fg-disabled"
                }`}
              >
                {done ? <Check size={11} strokeWidth={3} /> : i + 1}
              </span>
              <span className={`text-[11px] ${here ? "text-fg" : "text-fg-muted"}`}>{STEP_LABEL[s]}</span>
            </span>
            {i < steps.length - 1 && (
              <span className={`mx-1.5 mb-4 h-px flex-1 ${done ? "bg-fg" : "bg-line"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}

type Staged = { id: string; file: File; kind: ProofKind; url: string };

export default function TaskModal({ task, actor, onClose, onChange }: Props) {
  const [staged, setStaged] = useState<Staged[]>([]);
  const [note, setNote] = useState("");
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState<Action | null>(null); // action that needs a reason
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const stagedRef = useRef<Staged[]>([]);
  stagedRef.current = staged;

  const actions = getActions(task, actor);
  const mine = task.assignee === actor.name;
  const canAddProof = task.status === "PROOF_REQUIRED" && mine;
  const due = dueText(task.dueIn);
  const P = PRIORITY_ICON[task.priority];
  const self = isSelfAssigned(task);

  /* Esc closes, page behind stops scrolling */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  /* Free temporary file links when the window closes */
  useEffect(
    () => () => stagedRef.current.forEach((s) => URL.revokeObjectURL(s.url)),
    [],
  );

  const addFiles = (list: FileList | File[]) => {
    setError(null);
    const next: Staged[] = [];
    for (const f of Array.from(list)) {
      const kind = kindOf(f);
      if (!kind) {
        setError(`"${f.name}" is not supported. Use a photo, PDF, document or audio file.`);
        continue;
      }
      if (f.size > MAX_BYTES) {
        setError(`"${f.name}" is larger than 10 MB.`);
        continue;
      }
      if (stagedRef.current.length + next.length >= MAX_FILES) {
        setError(`You can attach up to ${MAX_FILES} files.`);
        break;
      }
      next.push({ id: `${Date.now()}-${f.name}-${next.length}`, file: f, kind, url: URL.createObjectURL(f) });
    }
    if (next.length) setStaged((s) => [...s, ...next]);
  };

  const removeStaged = (id: string) =>
    setStaged((s) => {
      const hit = s.find((x) => x.id === id);
      if (hit) URL.revokeObjectURL(hit.url);
      return s.filter((x) => x.id !== id);
    });

  const run = (a: Action) => {
    setError(null);

    if (a.needsNote) {
      setPending(a);
      return;
    }

    if (a.needsProof) {
      const text = note.trim();
      if (task.proof === "TEXT" && !text) {
        setError("This task needs a written proof. Add a note.");
        return;
      }
      if (staged.length === 0 && !text) {
        setError("Attach at least one file or write a note before submitting.");
        return;
      }
      const at = Date.now();
      const proofs: ProofFile[] = [
        ...staged.map((s) => ({
          id: s.id,
          name: s.file.name,
          kind: s.kind,
          size: s.file.size,
          url: s.url, // handed over to the proof, so it is not freed on close
          by: actor.name,
          at,
        })),
        ...(text
          ? [{ id: `n-${at}`, name: "Written note", kind: "TEXT" as const, size: 0, note: text, by: actor.name, at }]
          : []),
      ];
      onChange(applyAction(task, a, actor, { proofs }));
      stagedRef.current = [];
      setStaged([]);
      setNote("");
      return;
    }

    onChange(applyAction(task, a, actor));
  };

  const confirmReason = () => {
    if (!pending) return;
    if (reason.trim().length < 3) {
      setError("Tell the assignee what needs to change.");
      return;
    }
    onChange(applyAction(task, pending, actor, { note: reason.trim() }));
    setPending(null);
    setReason("");
    setError(null);
  };

  const addComment = (e: React.FormEvent) => {
    e.preventDefault();
    const text = comment.trim();
    if (!text) return;
    onChange({
      ...task,
      events: [
        ...task.events,
        { id: `${Date.now()}`, kind: "comment", who: actor.name, text, at: Date.now() },
      ],
    });
    setComment("");
  };

  const hint =
    task.status === "AWAITING_VERIFICATION" && mine
      ? "Waiting for a manager or admin to verify your proof."
      : task.status === "REJECTED" && !mine
        ? "Waiting for the assignee to make the changes."
        : actions.length === 0
          ? "No actions available for you on this task."
          : self
            ? "Assigned by you, so no verification is needed."
            : "";

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} aria-hidden="true" />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={task.title}
        className="relative flex max-h-[min(90vh,860px)] w-full max-w-[900px] flex-col overflow-hidden rounded-xl border border-line bg-surface"
      >
        {/* Header */}
        <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4">
          <span className="font-mono text-[12px] text-fg-muted">{task.key}</span>
          <span className="text-fg-disabled">/</span>
          <span className="min-w-0 flex-1 truncate text-[12.5px] text-fg-muted">{task.project}</span>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
          >
            <X size={17} strokeWidth={1.6} />
          </button>
        </div>

        {/* Body */}
        <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_272px]">
          {/* Main column */}
          <div className="min-w-0 space-y-6 p-5">
            <div>
              <h2 className="text-[20px] font-semibold leading-snug tracking-tight text-fg">{task.title}</h2>
            </div>

            <Stepper task={task} />

            {task.status === "REJECTED" && (
              <div className="rounded-lg border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-[13px] text-danger">
                Changes were requested. Read the latest comment below, then resume work.
              </div>
            )}

            <section>
              <h3 className="mb-1.5 text-[12.5px] font-medium text-fg-secondary">Description</h3>
              <p className="whitespace-pre-wrap text-[13.5px] leading-6 text-fg-secondary">
                {task.description || "No description."}
              </p>
            </section>

            {/* Proof */}
            <section>
              <div className="mb-2 flex items-center gap-2">
                <h3 className="text-[12.5px] font-medium text-fg-secondary">Proof</h3>
                {task.proof ? (
                  <span className="rounded-md bg-active px-1.5 py-0.5 text-[11px] text-fg-muted">
                    Required: {PROOF_LABEL[task.proof]}
                  </span>
                ) : (
                  <span className="text-[11.5px] text-fg-muted">Not required</span>
                )}
              </div>

              {task.proofs.length > 0 && (
                <ul className="space-y-2">
                  {task.proofs.map((p) => {
                    const Icon = KIND_ICON[p.kind];
                    return (
                      <li key={p.id} className="flex gap-3 rounded-lg border border-line p-2.5">
                        {p.kind === "IMAGE" && p.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={p.url} alt={p.name} className="h-14 w-14 shrink-0 rounded-md object-cover" />
                        ) : (
                          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-md bg-active text-fg-secondary">
                            <Icon size={20} strokeWidth={1.5} />
                          </span>
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-[13.5px] font-medium text-fg">{p.name}</p>
                          <p className="text-[12px] text-fg-muted">
                            {p.kind === "TEXT" ? "Text" : `${p.kind} · ${fmtSize(p.size)}`} · {p.by} · {ago(p.at)}
                          </p>
                          {p.note && <p className="mt-1.5 whitespace-pre-wrap text-[13px] text-fg-secondary">{p.note}</p>}
                        </div>
                        {p.url && (
                          <a
                            href={p.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex h-7 items-center gap-1 self-start rounded-lg px-2 text-[12.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
                          >
                            Open <ExternalLink size={12} strokeWidth={1.7} />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}

              {task.proofs.length === 0 && !canAddProof && (
                <p className="rounded-lg border border-dashed border-line px-3.5 py-4 text-center text-[13px] text-fg-muted">
                  {task.proof ? "No proof submitted yet." : "This task does not need proof."}
                </p>
              )}

              {canAddProof && (
                <div className="mt-3 space-y-3">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setDragging(true);
                    }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragging(false);
                      addFiles(e.dataTransfer.files);
                    }}
                    className={`rounded-lg border border-dashed px-4 py-6 text-center transition-colors duration-100 ${
                      dragging ? "border-fg bg-hover" : "border-line-strong"
                    }`}
                  >
                    <UploadCloud size={22} strokeWidth={1.4} className="mx-auto text-fg-muted" />
                    <p className="mt-2 text-[13.5px] text-fg">Drop files here or</p>
                    <button
                      type="button"
                      onClick={() => input.current?.click()}
                      className="mt-1.5 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong px-3 text-[13px] text-fg transition-colors duration-100 hover:bg-hover"
                    >
                      <Paperclip size={14} strokeWidth={1.7} /> Choose files
                    </button>
                    <p className="mt-2 text-[11.5px] text-fg-muted">
                      Photos, PDF, Word, Excel, audio. Up to {MAX_FILES} files, 10 MB each.
                    </p>
                    <input
                      ref={input}
                      type="file"
                      multiple
                      accept={ACCEPT}
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) addFiles(e.target.files);
                        e.target.value = "";
                      }}
                    />
                  </div>

                  {staged.length > 0 && (
                    <ul className="space-y-1.5">
                      {staged.map((s) => {
                        const Icon = KIND_ICON[s.kind];
                        return (
                          <li key={s.id} className="flex items-center gap-3 rounded-lg border border-line px-2.5 py-2">
                            {s.kind === "IMAGE" ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img src={s.url} alt="" className="h-10 w-10 shrink-0 rounded-md object-cover" />
                            ) : (
                              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-active text-fg-secondary">
                                <Icon size={17} strokeWidth={1.5} />
                              </span>
                            )}
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] text-fg">{s.file.name}</span>
                              <span className="block text-[11.5px] text-fg-muted">{fmtSize(s.file.size)}</span>
                            </span>
                            <button
                              type="button"
                              onClick={() => removeStaged(s.id)}
                              aria-label={`Remove ${s.file.name}`}
                              className="flex h-7 w-7 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"
                            >
                              <X size={14} strokeWidth={1.7} />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}

                  <div>
                    <label htmlFor="proof-note" className="mb-1.5 block text-[12.5px] text-fg-secondary">
                      Note {task.proof === "TEXT" ? "(required)" : "(optional)"}
                    </label>
                    <textarea
                      id="proof-note"
                      value={note}
                      onChange={(e) => setNote(e.target.value)}
                      rows={3}
                      maxLength={2000}
                      placeholder="Describe what you did"
                      className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3 py-2 text-[13.5px] text-fg outline-none placeholder:text-fg-disabled focus:border-fg-muted"
                    />
                  </div>
                </div>
              )}
            </section>

            {/* Activity */}
            <section>
              <h3 className="mb-2 text-[12.5px] font-medium text-fg-secondary">Activity</h3>
              <ul className="space-y-3">
                {task.events.map((e) => (
                  <li key={e.id} className="flex gap-2.5">
                    <Avatar name={e.who} size={22} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-5 text-fg-secondary">
                        <span className="font-medium text-fg">{e.who === actor.name ? "You" : e.who}</span>{" "}
                        {e.kind === "event" ? e.text : "commented"}
                        <span className="ml-2 text-[11.5px] text-fg-muted" suppressHydrationWarning>
                          {ago(e.at)}
                        </span>
                      </p>
                      {e.kind === "comment" && (
                        <p className="mt-1 whitespace-pre-wrap rounded-lg border border-line bg-inset/50 px-3 py-2 text-[13px] text-fg">
                          {e.text}
                        </p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>

              <form onSubmit={addComment} className="mt-3 flex gap-2">
                <input
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write a comment"
                  maxLength={1000}
                  aria-label="Write a comment"
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-3 text-[13.5px] text-fg outline-none placeholder:text-fg-disabled focus:border-fg-muted"
                />
                <button
                  type="submit"
                  disabled={!comment.trim()}
                  className="h-9 rounded-lg border border-line-strong px-3.5 text-[13px] text-fg transition-colors duration-100 hover:bg-hover disabled:opacity-40 disabled:hover:bg-transparent"
                >
                  Comment
                </button>
              </form>
            </section>
          </div>

          {/* Properties */}
          <aside className="border-t border-line bg-inset/40 p-4 md:border-l md:border-t-0">
            <p className="mb-1 text-[12.5px] font-medium text-fg-secondary">Details</p>
            <div className="divide-y divide-line">
              <Prop label="Status">
                <StatusBadge status={task.status} />
              </Prop>
              <Prop label="Assignee">
                <span className="flex items-center gap-2">
                  <Avatar name={task.assignee} />
                  <span className="truncate">{task.assignee === actor.name ? "You" : task.assignee}</span>
                </span>
              </Prop>
              <Prop label="Created by">
                <span className="flex items-center gap-2">
                  <Avatar name={task.createdBy} />
                  <span className="truncate">{task.createdBy === actor.name ? "You" : task.createdBy}</span>
                </span>
              </Prop>
              <Prop label="Project">{task.project}</Prop>
              <Prop label="Priority">
                <span className="flex items-center gap-1.5">
                  <P.icon size={15} strokeWidth={2} className={P.cls} />
                  {PRIORITY_LABEL[task.priority]}
                </span>
              </Prop>
              <Prop label="Due">
                <span suppressHydrationWarning>
                  <span className={due.over ? "text-danger" : ""}>{due.date}</span>
                  {due.rel && <span className="block text-[12px] text-fg-muted">{due.rel}</span>}
                </span>
              </Prop>
              <Prop label="Proof">{task.proof ? PROOF_LABEL[task.proof] : "Not required"}</Prop>
              <Prop label="Verification">{self ? "Skipped (self-assigned)" : "Manager or admin"}</Prop>
            </div>
          </aside>
        </div>

        {/* Action bar */}
        <div className="shrink-0 border-t border-line px-4 py-3">
          {error && (
            <p role="alert" className="mb-2 text-[12.5px] text-danger">
              {error}
            </p>
          )}

          {pending ? (
            <div className="space-y-2">
              <label htmlFor="reason" className="block text-[12.5px] text-fg-secondary">
                What needs to change?
              </label>
              <textarea
                id="reason"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={2}
                maxLength={1000}
                autoFocus
                className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3 py-2 text-[13.5px] text-fg outline-none focus:border-fg-muted"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPending(null);
                    setError(null);
                  }}
                  className="h-9 rounded-lg px-3.5 text-[13.5px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmReason}
                  className="h-9 rounded-lg bg-danger px-4 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90"
                >
                  Send back
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <p className="min-w-0 flex-1 text-[12.5px] text-fg-muted">{hint}</p>
              {actions.map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => run(a)}
                  className={`h-9 rounded-lg px-4 text-[13.5px] font-medium transition-colors duration-100 ${
                    a.tone === "primary"
                      ? "bg-fg text-app hover:opacity-90"
                      : a.tone === "danger"
                        ? "border border-danger/40 text-danger hover:bg-danger-soft"
                        : "border border-line-strong text-fg-secondary hover:bg-hover hover:text-fg"
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}