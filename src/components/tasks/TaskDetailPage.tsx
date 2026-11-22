"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil, Pin } from "lucide-react";
import HeaderActions from "../Layout/HeaderActions";
import AssigneePicker from "./AssigneePicker";
import FilesPanel from "./FilesPanel";
import { Mark, PriorityMark, ProofMark, HL, shortDate } from "./taskMarks";
import { Avatar } from "../team/teamUi";
import { taskApi, useTask, type Priority, type Status } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";
import { ago } from "./taskUi";

const input = "w-full rounded-lg bg-[var(--tab-bg)] px-3.5 text-[15px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]";
const PRI: Priority[] = ["LOW", "MEDIUM", "HIGH", "URGENT"];
const PRI_LABEL: Record<Priority, string> = { LOW: "Low", MEDIUM: "Medium", HIGH: "High", URGENT: "Urgent" };

export default function TaskDetailPage({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const t = useTask(id);
  const d = t.detail;
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "", priority: "MEDIUM" as Priority, start: "", due: "", assignee: null as { id: string; name: string } | null });
  const [pending, setPending] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const x = setTimeout(() => setToast(null), 3000); return () => clearTimeout(x); }, [toast]);

  const guard = async (fn: () => Promise<unknown>, ok?: string) => {
    setBusy(true);
    try { await fn(); if (ok) setToast(ok); t.refresh(); return true; }
    catch (e) { setToast(toFailure(e).message); return false; }
    finally { setBusy(false); }
  };

  const Header = (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-app px-4 md:px-6">
      <button type="button" onClick={() => router.push(`/${slug}/tasks`)} aria-label="Back to tasks" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7F7A69] transition-colors hover:bg-[#303030] hover:text-fg"><ArrowLeft size={19} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14.5px]">
        <Link href={`/${slug}/tasks`} className="text-[#7F7A69] hover:text-fg">Tasks</Link>
        <span className="text-[#5A5D61]">/</span>
        <span className="truncate font-medium text-fg">{d ? d.task.key : "…"}</span>
      </nav>
      <span className="flex-1" />
      <HeaderActions detail />
    </div>
  );

  if (t.loading && !d) return <>{Header}<div className="page-width px-5 pt-8 md:px-8" aria-busy="true"><div className="h-10 w-96 animate-pulse rounded bg-active" /><div className="mt-6 h-48 animate-pulse rounded-xl bg-active" /></div></>;
  if (t.error || !d) return <>{Header}<div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[17px] text-fg">{t.error ?? "Task not found."}</p><Link href={`/${slug}/tasks`} className="btn-solid mt-6 inline-flex">Back to tasks</Link></div></>;

  const k = d.task;
  const mine = k.assignee.id === (d as unknown as { meId?: string }).meId;
  void mine;

  const startEdit = () => {
    setDraft({ title: k.title, description: k.description, priority: k.priority, start: k.startAt ? k.startAt.slice(0, 10) : "", due: k.dueAt ? k.dueAt.slice(0, 10) : "", assignee: k.assignee });
    setEditing(true);
  };
  const saveEdit = async () => {
    const body: Record<string, unknown> = { title: draft.title, description: draft.description, priority: draft.priority, startAt: draft.start || null, dueAt: draft.due || null };
    if (d.can.reassign && draft.assignee && draft.assignee.id !== k.assignee.id) body.assigneeId = draft.assignee.id;
    if (await guard(() => taskApi.update(k.id, body), "Saved")) setEditing(false);
  };
  const run = async (action: string, needsNote: boolean) => {
    if (needsNote && pending !== action) return setPending(action);
    const note = needsNote ? reason : action === "submit" ? proofNote : "";
    if (await guard(() => taskApi.transition(k.id, action, note), "Updated")) { setPending(null); setReason(""); setProofNote(""); }
  };
  const send = async (e: React.FormEvent) => { e.preventDefault(); if (comment.trim() && (await guard(() => taskApi.comment(k.id, comment)))) setComment(""); };
  const submitting = d.actions.some((a) => a.id === "submit") && d.can.addProof;

  const row = (label: string, v: React.ReactNode) => <div className="flex items-center gap-4 border-b border-line py-3.5"><dt className="w-28 shrink-0 text-[13.5px] text-[#7F7A69]">{label}</dt><dd className="min-w-0 flex-1 text-[14.5px] text-fg">{v}</dd></div>;

  return (
    <>
      {Header}
      <div className="page-width page-pad px-5 pb-24 pt-8 md:px-8">
        <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-10">
            {editing ? (
              <div className="space-y-4">
                <input aria-label="Title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} maxLength={120} className={`${input} h-12 text-[18px]`} />
                <textarea aria-label="Description" value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={5} maxLength={2000} className={`${input} font-detail resize-none py-3 text-[16px] leading-7`} />
                {d.can.reassign && <AssigneePicker value={draft.assignee} onChange={(p) => setDraft({ ...draft, assignee: p })} />}
                <div className="grid gap-3 sm:grid-cols-3">
                  <select aria-label="Priority" value={draft.priority} onChange={(e) => setDraft({ ...draft, priority: e.target.value as Priority })} className={`${input} h-11`}>{PRI.map((p) => <option key={p} value={p}>{PRI_LABEL[p]}</option>)}</select>
                  <input aria-label="Start date" type="date" value={draft.start} onChange={(e) => setDraft({ ...draft, start: e.target.value })} className={`${input} h-11`} />
                  <input aria-label="Due date" type="date" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} className={`${input} h-11`} />
                </div>
                <div className="flex gap-2"><button type="button" disabled={busy} onClick={saveEdit} className="btn-solid">Save</button><button type="button" onClick={() => setEditing(false)} className="btn-quiet">Cancel</button></div>
              </div>
            ) : (
              <div>
                <div className="flex items-start gap-4">
                  <h1 className="min-w-0 flex-1 text-[26px] font-semibold leading-tight tracking-tight text-fg">{k.title}</h1>
                  {d.can.edit && <button type="button" onClick={startEdit} className="btn-quiet"><Pencil size={16} /> Edit</button>}
                </div>
                <div className="mt-3"><Mark status={k.status as Status} /></div>
                <p className="font-detail mt-6 whitespace-pre-wrap text-[17px] leading-8 text-[#C9C6BC]">{k.description || "No description was added."}</p>
                {k.status === "REJECTED" && <p className="mt-5 text-[14.5px]" style={{ color: HL.rose }}>Rework was requested. Read the latest comment below, then resume.</p>}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 border-y border-line py-4">
              {d.actions.length === 0 && <p className="mr-auto text-[14px] text-[#7F7A69]">{k.status === "AWAITING_VERIFICATION" ? "Waiting for a manager or admin to approve." : "Nothing for you to do right now."}</p>}
              {pending && d.actions.find((a) => a.id === pending)?.needsNote ? (
                <div className="w-full space-y-3">
                  <label htmlFor="rs" className="block text-[14px] text-[#7F7A69]">What needs to change?</label>
                  <textarea id="rs" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} rows={3} maxLength={1000} className={`${input} resize-none py-3`} />
                  <div className="flex gap-2"><button type="button" disabled={busy} onClick={() => run(pending, true)} className="btn-solid">Send back</button><button type="button" onClick={() => setPending(null)} className="btn-quiet">Cancel</button></div>
                </div>
              ) : d.actions.map((a) => <button key={a.id} type="button" disabled={busy} onClick={() => run(a.id, a.needsNote)} className={a.tone === "primary" ? "btn-solid" : "btn-quiet"}>{a.label}</button>)}
            </div>

            <FilesPanel taskId={k.id} kind="MATERIAL" title="Work material" hint="Drawings, photos and documents that explain the job." empty="No material was added." files={d.files} canUpload={d.can.addMaterial} onChanged={t.refresh} notify={setToast} />
            <FilesPanel taskId={k.id} kind="PROOF" title="Proof of work" hint={k.proofRequired ? "Required before this task can be finished." : "Optional for this task."} empty="No proof has been added yet." files={d.files} canUpload={d.can.addProof} onChanged={t.refresh} notify={setToast} />

            {submitting && (
              <div>
                <label htmlFor="pf" className="mb-2 block text-[14px] text-[#7F7A69]">Note for the reviewer</label>
                <textarea id="pf" value={proofNote} onChange={(e) => setProofNote(e.target.value)} rows={3} maxLength={1000} placeholder="Describe what you did" className={`${input} resize-none py-3`} />
              </div>
            )}

            <section>
              <h2 className="mb-5 text-[17px] font-semibold text-fg">Activity</h2>
              <ul className="space-y-5">
                {d.events.map((e) => (
                  <li key={e.id} className="flex gap-3.5">
                    <Avatar name={e.actor} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[14.5px] leading-6 text-[#7F7A69]"><span className="font-medium text-fg">{e.actor}</span> {e.kind === "EVENT" ? e.text : e.kind === "PROOF_NOTE" ? "added a proof note" : "commented"}<span className="ml-2 text-[12.5px]" suppressHydrationWarning>{ago(e.at)}</span></p>
                      {e.kind !== "EVENT" && <p className="font-detail mt-1.5 whitespace-pre-wrap text-[16px] leading-7 text-fg">{e.text}</p>}
                    </div>
                  </li>
                ))}
              </ul>
              <form onSubmit={send} className="mt-6 flex gap-2.5">
                <input value={comment} onChange={(e) => setComment(e.target.value)} maxLength={1000} placeholder="Write a comment" aria-label="Write a comment" className={`${input} h-11`} />
                <button type="submit" disabled={!comment.trim() || busy} className="btn-solid">Send</button>
              </form>
            </section>
          </div>

          <aside>
            <h2 className="text-[15px] font-semibold text-fg">Details</h2>
            <dl className="mt-1 border-t border-line">
              {row("Assigned to", <span className="flex items-center gap-2.5"><Avatar name={k.assignee.name} size={24} />{k.assignee.name}</span>)}
              {row("Created by", k.createdBy.name)}
              {row("Start", shortDate(k.startAt))}
              {row("Due", <span style={k.overdue ? { color: HL.rose } : undefined}>{shortDate(k.dueAt)}</span>)}
              {row("Priority", <PriorityMark p={k.priority} />)}
              {row("Proof", <span className="flex items-center gap-2"><ProofMark required={k.proofRequired} />{k.proofRequired ? "Required" : "Not required"}</span>)}
              {row("Approval", k.selfAssigned ? "Not needed" : "Manager or admin")}
              {k.doFirst && row("Pinned", <span className="flex items-center gap-2"><Pin size={15} fill={HL.blue} style={{ color: HL.blue }} />Do first</span>)}
            </dl>
          </aside>
        </div>
      </div>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </>
  );
}