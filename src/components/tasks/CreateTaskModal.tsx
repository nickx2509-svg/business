"use client";

import { useRef, useState } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { Modal, field } from "../team/teamUi";
import AssigneePicker from "./AssigneePicker";
import { taskApi, type Priority, type Role } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";
import { PRIORITY_LABEL, fmtSize } from "./taskUi";

type Props = { role: Role; meId: string; meName: string; onClose: () => void; onCreated: (id: string, warnings: string[]) => void };
const label = "mb-2 block text-[16px] text-fg-secondary";
const MAX = 10 * 1024 * 1024;

export default function CreateTaskModal({ role, meId, meName, onClose, onCreated }: Props) {
  const staff = role !== "EMPLOYEE";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [assignee, setAssignee] = useState<{ id: string; name: string } | null>({ id: meId, name: meName });
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [due, setDue] = useState("");
  const [proof, setProof] = useState(false);
  const [files, setFiles] = useState<File[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const pick = useRef<HTMLInputElement>(null);
  const [start, setStart] = useState("");

  const self = assignee?.id === meId;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (title.trim().length < 2) return setErrors({ title: "Enter a title of at least 2 characters." });
    if (!assignee) return setErrors({ assigneeId: "Choose who this task is for." });
    setBusy(true);
    try {
      const r = await taskApi.create({ title, description, assigneeId: assignee.id, priority, dueAt: due || null, proofRequired: proof });
      const warnings: string[] = [];
      for (const f of files) {
        try { await taskApi.upload(r.id, "MATERIAL", f); }
        catch (err) { warnings.push(`${f.name}: ${toFailure(err).message}`); }
      }
      onCreated(r.id, warnings);
    } catch (err) {
      const f = toFailure(err);
      setErrors(Object.keys(f.fields).length ? f.fields : { form: f.message });
      setBusy(false);
    }
  };

  const addFiles = (list: FileList) => {
    const next = [...files];
    for (const f of Array.from(list)) if (f.size <= MAX && next.length < 10) next.push(f);
    setFiles(next);
  };

  return (
    <Modal label="New task" onClose={onClose} size="md">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-7">
        <h2 className="flex-1 text-[22px] font-semibold text-fg">New task</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={20} strokeWidth={1.6} /></button>
      </div>

      <form onSubmit={submit} noValidate className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-7">
        <div>
          <label htmlFor="ct-title" className={label}>What needs to be done?</label>
          <input id="ct-title" value={title} onChange={(e) => { setTitle(e.target.value); setErrors({}); }} maxLength={120} autoFocus placeholder="e.g. Inspect the generator room" className={`${field} h-12 text-[17px]`} />
          {errors.title && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.title}</p>}
        </div>

        <div>
          <label htmlFor="ct-desc" className={label}>Details</label>
          <textarea id="ct-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} maxLength={2000} placeholder="Steps, places, anything the person should know" className={`${field} resize-none py-3 text-[16px]`} />
        </div>

        <div>
          <span className={label}>Who is it for?</span>
          <AssigneePicker value={assignee} onChange={setAssignee} disabled={!staff}
            note={!staff ? "You can create tasks for yourself. A manager can assign work to you." : self ? "Assigned to yourself, so no verification step." : "A manager or admin will verify the proof."} />
          {errors.assigneeId && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.assigneeId}</p>}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <span className={label}>Priority</span>
            <div role="radiogroup" aria-label="Priority" className="grid grid-cols-4 gap-0.5 rounded-lg bg-inset p-1">
              {(["LOW", "MEDIUM", "HIGH", "URGENT"] as Priority[]).map((p) => (
                <button key={p} type="button" role="radio" aria-checked={priority === p} onClick={() => setPriority(p)}
                  className={`h-10 rounded-md text-[14px] ${priority === p ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"}`}>{PRIORITY_LABEL[p]}</button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="ct-due" className={label}>Due date</label>
            <input id="ct-due" type="date" value={due} onChange={(e) => { setDue(e.target.value); setErrors({}); }} className={`${field} h-12 text-[16px]`} />
            {errors.dueAt && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.dueAt}</p>}
          </div>
        </div>

        <button type="button" role="switch" aria-checked={proof} onClick={() => setProof((v) => !v)} className="flex w-full items-center gap-4 rounded-xl border border-line p-4 text-left">
          <span className="min-w-0 flex-1">
            <span className="block text-[17px] text-fg">Proof is required</span>
            <span className="block text-[15px] text-fg-muted">The assignee must add a photo, document or note before finishing.</span>
          </span>
          <span aria-hidden="true" className={`relative h-7 w-12 shrink-0 rounded-full transition-colors duration-150 ${proof ? "bg-olive" : "bg-active"}`}>
            <span className={`absolute top-1 h-5 w-5 rounded-full bg-app transition-all duration-150 ${proof ? "left-[26px]" : "left-1"}`} />
          </span>
        </button>

        <div>
          <span className={label}>Work material <span className="text-fg-muted">(optional)</span></span>
          {files.length > 0 && (
            <ul className="mb-3 divide-y divide-line rounded-xl border border-line">
              {files.map((f, i) => (
                <li key={`${f.name}-${i}`} className="flex items-center gap-3 px-4 py-2.5">
                  <FileText size={19} strokeWidth={1.5} className="text-fg-muted" />
                  <span className="min-w-0 flex-1 truncate text-[15px] text-fg">{f.name}</span>
                  <span className="text-[14px] text-fg-muted">{fmtSize(f.size)}</span>
                  <button type="button" onClick={() => setFiles((l) => l.filter((_, x) => x !== i))} aria-label={`Remove ${f.name}`} className="text-fg-muted hover:text-fg"><X size={16} strokeWidth={1.8} /></button>
                </li>
              ))}
            </ul>
          )}
          <button type="button" onClick={() => pick.current?.click()} className="flex h-11 items-center gap-2 rounded-lg border border-line-strong px-4 text-[15px] text-fg hover:bg-hover"><Paperclip size={17} strokeWidth={1.7} /> Attach drawings, photos or documents</button>
          <input ref={pick} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) addFiles(e.target.files); e.target.value = ""; }} />
        </div>

        {errors.form && <p role="alert" className="text-[15px] text-danger">{errors.form}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="h-12 rounded-lg px-5 text-[16px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
          <button type="submit" disabled={busy} className="h-12 rounded-lg bg-fg px-6 text-[16px] font-medium text-app hover:opacity-90 disabled:opacity-50">{busy ? "Creating…" : "Create task"}</button>
        </div>
        <div>
  <label htmlFor="ct-start" className={label}>Start date</label>
  <input id="ct-start" type="date" value={start} onChange={(e) => { setStart(e.target.value); setErrors({}); }} className={`${field} h-12 text-[16px]`} />
  {errors.startAt && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.startAt}</p>}
</div>
      </form>
    </Modal>
  );
}