"use client";

import { useState } from "react";
import SlidingTabs from "../ui/SlidingTabs";
import AssigneePicker from "./AssigneePicker";
import { DialogForm, Field, areaCls, inputCls } from "../ui/Dialog";
import { taskApi, type Priority } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";

const PRI: { id: Priority; label: string }[] = [{ id: "LOW", label: "Low" }, { id: "MEDIUM", label: "Medium" }, { id: "HIGH", label: "High" }, { id: "URGENT", label: "Urgent" }];

export default function TaskEditDialog({ task, canReassign, onClose, onSaved }: {
  task: { id: string; title: string; description: string; priority: Priority; startAt: string | null; dueAt: string | null; assignee: { id: string; name: string } };
  canReassign: boolean; onClose: () => void; onSaved: () => void;
}) {
  const [title, setTitle] = useState(task.title); const [desc, setDesc] = useState(task.description);
  const [priority, setPriority] = useState<Priority>(task.priority);
  const [start, setStart] = useState(task.startAt?.slice(0, 10) ?? ""); const [due, setDue] = useState(task.dueAt?.slice(0, 10) ?? "");
  const [assignee, setAssignee] = useState<{ id: string; name: string } | null>(task.assignee);
  const [errs, setErrs] = useState<Record<string, string>>({}); const [err, setErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);

  const submit = async () => {
    const e: Record<string, string> = {};
    if (title.trim().length < 3) e.title = "Task title is required (at least 3 characters)";
    if (start && due && start > due) e.startAt = "The start date is after the due date";
    setErrs(e); if (Object.keys(e).length) return;
    setBusy(true); setErr(null);
    try {
      const body: Record<string, unknown> = { title, description: desc, priority, startAt: start || null, dueAt: due || null };
      if (canReassign && assignee && assignee.id !== task.assignee.id) body.assigneeId = assignee.id;
      await taskApi.update(task.id, body); onSaved();
    } catch (x) { const f = toFailure(x); setErrs(f.fields ?? {}); setErr(Object.keys(f.fields ?? {}).length ? null : f.message); setBusy(false); }
  };
  return (
    <DialogForm title="Edit details" size="lg" onClose={onClose} onSubmit={submit} busy={busy} error={err}>
      <Field label="Title" htmlFor="te-t" error={errs.title}><input id="te-t" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className={inputCls(!!errs.title)} /></Field>
      <Field label="Description" htmlFor="te-d"><textarea id="te-d" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={2000} rows={5} className={`${areaCls()} font-detail`} /></Field>
      {canReassign && <Field label="Assigned to"><AssigneePicker value={assignee} onChange={setAssignee} /></Field>}
      <Field label="Priority"><SlidingTabs label="Priority" value={priority} onChange={setPriority} items={PRI} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" htmlFor="te-s" error={errs.startAt}><input id="te-s" type="date" value={start} onChange={(e) => setStart(e.target.value)} className={inputCls(!!errs.startAt)} /></Field>
        <Field label="Due date" htmlFor="te-du" error={errs.dueAt}><input id="te-du" type="date" value={due} onChange={(e) => setDue(e.target.value)} className={inputCls(!!errs.dueAt)} /></Field>
      </div>
    </DialogForm>
  );
}