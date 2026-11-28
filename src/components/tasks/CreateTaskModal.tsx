"use client";

import { useEffect, useMemo, useState } from "react";
import SlidingTabs from "../ui/SlidingTabs";
import AssigneePicker from "./AssigneePicker";
import { DialogForm, Field, areaCls, inputCls, Switch } from "../ui/Dialog";
import { taskApi, type Priority } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";

type Opts = Awaited<ReturnType<typeof taskApi.options>>;
const PRI: { id: Priority; label: string }[] = [{ id: "LOW", label: "Low" }, { id: "MEDIUM", label: "Medium" }, { id: "HIGH", label: "High" }, { id: "URGENT", label: "Urgent" }];
const fmt = (d: string) => (d ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short" }).format(new Date(`${d}T12:00:00`)) : "");

export default function CreateTaskModal({ role, meId, meName, onClose, onCreated }: { role: string; meId: string; meName: string; onClose: () => void; onCreated: (id: string) => void }) {
  const qs = typeof window === "undefined" ? new URLSearchParams() : new URLSearchParams(window.location.search);
  const [title, setTitle] = useState(""); const [desc, setDesc] = useState("");
  const [assignee, setAssignee] = useState<{ id: string; name: string } | null>(role === "EMPLOYEE" ? { id: meId, name: meName } : null);
  const [priority, setPriority] = useState<Priority>("MEDIUM");
  const [start, setStart] = useState(""); const [due, setDue] = useState(""); const [proof, setProof] = useState(true);
  const [projectId, setProjectId] = useState(qs.get("project") ?? ""); const [teamId, setTeamId] = useState(qs.get("team") ?? "");
  const [opts, setOpts] = useState<Opts | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({}); const [formErr, setFormErr] = useState<string | null>(null); const [busy, setBusy] = useState(false);

  useEffect(() => { taskApi.options().then(setOpts).catch(() => setOpts({ projects: [], teams: [] })); }, []);
  const project = opts?.projects.find((p) => p.id === projectId), team = opts?.teams.find((t) => t.id === teamId);
  const allowed = useMemo(() => { const s = [project?.people, team?.people].filter(Boolean) as string[][]; return s.length ? s.reduce((a, b) => a.filter((x) => b.includes(x))) : null; }, [project, team]);
  useEffect(() => { if (assignee && allowed && !allowed.includes(assignee.id)) setAssignee(null); }, [allowed]); // eslint-disable-line react-hooks/exhaustive-deps
  const clear = (k: string) => setErrors((e) => { const n = { ...e }; delete n[k]; return n; });
  const summary = [assignee && `Assigned to ${assignee.id === meId ? "you" : assignee.name}`, due && `due ${fmt(due)}`, project && `in ${project.name}`, team && `for ${team.name}`].filter(Boolean).join(" · ");

  const submit = async () => {
    const er: Record<string, string> = {};
    if (title.trim().length < 3) er.title = "Task title is required (at least 3 characters)";
    if (!assignee) er.assigneeId = "Choose who will do this";
    if (start && due && start > due) er.startAt = "The start date is after the due date";
    setErrors(er); if (Object.keys(er).length) return;
    setBusy(true); setFormErr(null);
    try { onCreated((await taskApi.create({ title, description: desc, assigneeId: assignee!.id, priority, dueAt: due || null, startAt: start || null, proofRequired: proof, projectId: projectId || null, teamId: teamId || null })).id); }
    catch (x) { const f = toFailure(x); setErrors(f.fields ?? {}); setFormErr(Object.keys(f.fields ?? {}).length ? null : f.message); setBusy(false); }
  };

  return (
    <DialogForm title="New task" size="lg" onClose={onClose} onSubmit={submit} busy={busy} error={formErr} submit="Create" footerNote={summary}>
      <Field label="Title" htmlFor="ct-title" error={errors.title}><input id="ct-title" value={title} onChange={(e) => { setTitle(e.target.value); clear("title"); }} maxLength={120} placeholder="e.g. Inspect the generator room" className={inputCls(!!errors.title)} /></Field>
      <Field label="Description" htmlFor="ct-desc"><textarea id="ct-desc" value={desc} onChange={(e) => setDesc(e.target.value)} maxLength={2000} rows={3} placeholder="What does done look like?" className={`${areaCls()} font-detail`} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Project" htmlFor="ct-pr"><select id="ct-pr" value={projectId} onChange={(e) => setProjectId(e.target.value)} className={inputCls()}><option value="">No project</option>{(opts?.projects ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Team" htmlFor="ct-tm"><select id="ct-tm" value={teamId} onChange={(e) => setTeamId(e.target.value)} className={inputCls()}><option value="">No team</option>{(opts?.teams ?? []).map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select></Field>
      </div>
      {allowed && <p className="-mt-2 text-[13px] text-[#9A9688]">{allowed.length ? `Only ${allowed.length} ${allowed.length === 1 ? "person" : "people"} can be chosen.` : "No one is in both this project and this team."}</p>}
      {role !== "EMPLOYEE" ? <Field label="Assign to" error={errors.assigneeId}><AssigneePicker value={assignee} onChange={(p) => { setAssignee(p); clear("assigneeId"); }} allowedIds={allowed ?? undefined} /></Field> : <p className="text-[14.5px] text-[#EDEDED]">Assigned to you</p>}
      <Field label="Priority"><SlidingTabs label="Priority" value={priority} onChange={setPriority} items={PRI} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" htmlFor="ct-s" error={errors.startAt}><input id="ct-s" type="date" value={start} onChange={(e) => { setStart(e.target.value); clear("startAt"); }} className={inputCls(!!errors.startAt)} /></Field>
        <Field label="Due date" htmlFor="ct-d" error={errors.dueAt}><input id="ct-d" type="date" value={due} onChange={(e) => { setDue(e.target.value); clear("dueAt"); }} className={inputCls(!!errors.dueAt)} /></Field>
      </div>
      <Switch on={proof} onChange={setProof} label="Proof is required" text={proof ? "The assignee uploads evidence, and a manager approves it." : "The assignee can finish without evidence."} />
    </DialogForm>
  );
}