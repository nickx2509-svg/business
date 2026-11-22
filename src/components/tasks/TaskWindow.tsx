"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { CloseButton, Modal, Avatar, field } from "../team/teamUi";
import AssigneePicker from "./AssigneePicker";
import FilesPanel from "./FilesPanel";
import { taskApi, type Priority, type useTask } from "../../hook/useTask";
import { PRIORITY_LABEL, PriorityText, StatusTag, ago, dueText } from "./taskUi";

type Props = { taskId: string; state: ReturnType<typeof useTask>; onClose: () => void; onChanged: () => void; notify: (m: string) => void };

export default function TaskWindow({ taskId, state, onClose, onChanged, notify }: Props) {
  const { detail: d, loading, error, refresh } = state;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "", priority: "MEDIUM" as Priority, due: "", assignee: null as { id: string; name: string } | null });
  const [pending, setPending] = useState<string | null>(null); // action that needs a written reason
  const [reason, setReason] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);

  const changed = () => { refresh(); onChanged(); };
  const guard = async (fn: () => Promise<unknown>, okMsg?: string) => {
    setBusy(true);
    try { await fn(); if (okMsg) notify(okMsg); changed(); return true; }
    catch (e) { notify(toFailure(e).message); return false; }
    finally { setBusy(false); }
  };

  if (loading && !d) return <Modal label="Task" onClose={onClose} size="lg"><div className="space-y-4 p-8"><div className="h-9 w-80 animate-pulse rounded bg-active" /><div className="h-48 animate-pulse rounded-xl bg-active" /></div></Modal>;
  if (error || !d) return <Modal label="Task" onClose={onClose} size="lg"><div className="p-10 text-center"><p className="text-[18px] text-fg">{error ?? "Task not found."}</p><button type="button" onClick={onClose} className="mt-5 h-11 rounded-lg bg-fg px-5 text-[16px] text-app">Close</button></div></Modal>;

  const t = d.task;
  const startEdit = () => {
    setDraft({ title: t.title, description: t.description, priority: t.priority, due: t.dueAt ? t.dueAt.slice(0, 10) : "", assignee: t.assignee });
    setEditing(true);
  };
  const saveEdit = async () => {
    const body: Record<string, unknown> = { title: draft.title, description: draft.description, priority: draft.priority, dueAt: draft.due || null };
    if (d.can.reassign && draft.assignee && draft.assignee.id !== t.assignee.id) body.assigneeId = draft.assignee.id;
    if (await guard(() => taskApi.update(t.id, body), "Task updated")) setEditing(false);
  };

  const run = async (id: string, needsNote: boolean) => {
    if (needsNote && pending !== id) { setPending(id); return; }
    const note = needsNote ? reason : id === "submit" ? proofNote : "";
    if (await guard(() => taskApi.transition(t.id, id, note), "Done")) { setPending(null); setReason(""); setProofNote(""); }
  };

  const sendComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    if (await guard(() => taskApi.comment(t.id, comment))) setComment("");
  };

  const prop = (k: string, v: React.ReactNode) => (
    <div className="flex items-start gap-3 py-3"><dt className="w-28 shrink-0 pt-0.5 text-[15px] text-fg-muted">{k}</dt><dd className="min-w-0 flex-1 text-[16px] text-fg">{v}</dd></div>
  );
  const submitting = pending === "submit" || (d.actions.some((a) => a.id === "submit") && d.can.addProof);

  return (
    <Modal label={t.title} onClose={onClose} size="lg">
      <div className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-6">
        <span className="font-mono text-[14px] text-fg-muted">{t.key}</span>
        <span className="flex-1" />
        {d.can.edit && !editing && <button type="button" onClick={startEdit} className="flex h-9 items-center gap-2 rounded-lg px-3 text-[15px] text-fg-secondary hover:bg-hover hover:text-fg"><Pencil size={15} strokeWidth={1.7} /> Edit</button>}
        <CloseButton onClose={onClose} />
      </div>

      <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[minmax(0,1fr)_290px]">
        <div className="min-w-0 space-y-9 p-7">
          {editing ? (
            <div className="space-y-4">
              <input aria-label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={120} className={`${field} h-12 text-[18px]`} />
              <textarea aria-label="Details" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={4} maxLength={2000} className={`${field} resize-none py-3 text-[16px]`} />
              {d.can.reassign && <AssigneePicker value={draft.assignee} onChange={(p) => setDraft({ ...draft, assignee: p })} />}
              <div className="grid gap-4 sm:grid-cols-2">
                <select aria-label="Priority" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })} className={`${field} h-12 text-[16px]`}>
                  {(Object.keys(PRIORITY_LABEL) as Priority[]).map((p) => <option key={p} value={p}>{PRIORITY_LABEL[p]}</option>)}
                </select>
                <input aria-label="Due date" type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} className={`${field} h-12 text-[16px]`} />
              </div>
              <div className="flex justify-end gap-3"><button type="button" onClick={() => setEditing(false)} className="h-11 rounded-lg px-5 text-[15px] text-fg-secondary hover:bg-hover">Cancel</button><button type="button" disabled={busy} onClick={saveEdit} className="h-11 rounded-lg bg-fg px-5 text-[15px] font-medium text-app disabled:opacity-50">Save</button></div>
            </div>
          ) : (
            <div>
              <h2 className="text-[28px] font-semibold leading-tight tracking-tight text-fg">{t.title}</h2>
              <div className="mt-4"><StatusTag status={t.status} /></div>
              <p className="mt-5 whitespace-pre-wrap text-[17px] leading-8 text-fg-secondary">{t.description || "No details were added."}</p>
              {t.status === "REJECTED" && <p className="mt-5 rounded-xl border border-clay/40 bg-clay-soft px-4 py-3 text-[16px] text-clay">Changes were requested. Read the latest comment below, then resume work.</p>}
            </div>
          )}

          <FilesPanel taskId={t.id} kind="MATERIAL" title="Work material" hint="Drawings, photos and documents that explain the job." empty="No material was added." files={d.files} canUpload={d.can.addMaterial} onChanged={changed} notify={notify} />

          <FilesPanel taskId={t.id} kind="PROOF" title="Proof of work" hint={t.proofRequired ? "Required before this task can be finished." : "Optional for this task."} empty="No proof has been added yet." files={d.files} canUpload={d.can.addProof} onChanged={changed} notify={notify} />

          {submitting && (
            <div>
              <label htmlFor="pf-note" className="mb-2 block text-[16px] text-fg-secondary">Note for the reviewer <span className="text-fg-muted">(optional if you attached proof)</span></label>
              <textarea id="pf-note" value={proofNote} onChange={(e) => setProofNote(e.target.value)} rows={3} maxLength={1000} placeholder="Describe what you did" className={`${field} resize-none py-3 text-[16px]`} />
            </div>
          )}

          <section>
            <h3 className="mb-4 text-[19px] font-semibold text-fg">Activity</h3>
            <ul className="space-y-5">
              {d.events.map((e) => (
                <li key={e.id} className="flex gap-3.5">
                  <Avatar name={e.actor} size={34} />
                  <div className="min-w-0 flex-1">
                    <p className="text-[16px] leading-6 text-fg-secondary"><span className="font-medium text-fg">{e.actor}</span> {e.kind === "EVENT" ? e.text : e.kind === "PROOF_NOTE" ? "added a proof note" : "commented"}<span className="ml-2 text-[14px] text-fg-muted">{ago(e.at)}</span></p>
                    {e.kind !== "EVENT" && <p className="mt-1.5 whitespace-pre-wrap rounded-xl border border-line bg-inset/50 px-4 py-3 text-[16px] leading-6 text-fg">{e.text}</p>}
                  </div>
                </li>
              ))}
            </ul>
            <form onSubmit={sendComment} className="mt-5 flex gap-3">
              <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="Write a comment" aria-label="Write a comment" className={`${field} h-12 text-[16px]`} />
              <button type="submit" disabled={!comment.trim() || busy} className="h-12 rounded-lg border border-line-strong px-5 text-[15px] text-fg hover:bg-hover disabled:opacity-40">Send</button>
            </form>
          </section>
        </div>

        <aside className="border-t border-line bg-inset/40 p-7 md:border-l md:border-t-0">
          <h3 className="mb-1 text-[17px] font-semibold text-fg">Details</h3>
          <dl className="divide-y divide-line">
            {prop("Assigned to", <span className="flex items-center gap-2.5"><Avatar name={t.assignee.name} size={28} />{t.assignee.name}</span>)}
            {prop("Created by", t.createdBy.name)}
            {prop("Due", <span className={t.overdue ? "font-medium text-clay" : ""}>{dueText(t.dueAt)}</span>)}
            {prop("Priority", <PriorityText p={t.priority} />)}
            {prop("Proof", t.proofRequired ? "Required" : "Not required")}
            {prop("Checked by", t.selfAssigned ? "Not needed (self-assigned)" : "A manager or admin")}
          </dl>
        </aside>
      </div>

      <div className="shrink-0 border-t border-line px-7 py-4">
        {pending && d.actions.find((a) => a.id === pending)?.needsNote ? (
          <div className="space-y-3">
            <label htmlFor="rs" className="block text-[16px] text-fg-secondary">What needs to change?</label>
            <textarea id="rs" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} rows={2} maxLength={1000} className={`${field} resize-none py-3 text-[16px]`} />
            <div className="flex justify-end gap-3"><button type="button" onClick={() => setPending(null)} className="h-11 rounded-lg px-5 text-[15px] text-fg-secondary hover:bg-hover">Cancel</button><button type="button" disabled={busy} onClick={() => run(pending, true)} className="h-11 rounded-lg bg-danger px-5 text-[15px] font-medium text-app disabled:opacity-50">Send back</button></div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-end gap-3">
            {d.actions.length === 0 && <p className="mr-auto text-[15px] text-fg-muted">{t.status === "AWAITING_VERIFICATION" ? "Waiting for a manager or admin to check the proof." : "Nothing for you to do on this task right now."}</p>}
            {d.actions.map((a) => (
              <button key={a.id} type="button" disabled={busy} onClick={() => run(a.id, a.needsNote)}
                className={`h-12 rounded-lg px-6 text-[16px] font-medium disabled:opacity-50 ${a.tone === "primary" ? "bg-fg text-app hover:opacity-90" : a.tone === "danger" ? "border border-clay/50 text-clay hover:bg-clay-soft" : "border border-line-strong text-fg-secondary hover:bg-hover hover:text-fg"}`}>{a.label}</button>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}