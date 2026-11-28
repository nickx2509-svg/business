"use client";

import { useState } from "react";
import { DialogForm, Field, areaCls, inputCls } from "../ui/Dialog";
import { projectApi, type ProjectInput } from "../../hook/projects/useProjects";
import { toFailure } from "../../lib/api/api-client";

type Opt = { id: string; name: string };
const today = () => new Date().toISOString().slice(0, 10);

export default function ProjectForm({ mode, id, initial, teams, owners, pickOwner, onClose, onDone }: {
  mode: "create" | "edit"; id?: string; initial?: ProjectInput; teams: Opt[]; owners: Opt[]; pickOwner: boolean; onClose: () => void; onDone: (id: string) => void;
}) {
  const [v, setV] = useState({ name: initial?.name ?? "", description: initial?.description ?? "", startAt: initial?.startAt ?? today(), dueAt: initial?.dueAt ?? "", visibility: initial?.visibility ?? "COMPANY", ownerId: initial?.ownerId ?? "", teamIds: initial?.teamIds ?? ([] as string[]) });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: string, x: unknown) => { setV((s) => ({ ...s, [k]: x })); setErrs((e) => { const n = { ...e }; delete n[k]; return n; }); };

  const submit = async () => {
    const e: Record<string, string> = {};
    if (v.name.trim().length < 2) e.name = "Project name is required";
    if (!v.startAt) e.startAt = "Choose a start date";
    if (!v.dueAt) e.dueAt = "Choose a due date";
    else if (v.startAt && v.dueAt < v.startAt) e.dueAt = "The due date is before the start date";
    setErrs(e);
    if (Object.keys(e).length) return;
    setBusy(true); setErr(null);
    try {
      const body: ProjectInput = { name: v.name.trim(), description: v.description, startAt: v.startAt, dueAt: v.dueAt, visibility: v.visibility, teamIds: v.teamIds, ...(pickOwner && v.ownerId ? { ownerId: v.ownerId } : {}) };
      const r = mode === "create" ? await projectApi.create(body) : (await projectApi.update(id!, body), { id: id! });
      onDone(r.id);
    } catch (x) { const f = toFailure(x); setErrs(f.fields ?? {}); setErr(Object.keys(f.fields ?? {}).length ? null : f.message); setBusy(false); }
  };

  return (
    <DialogForm title={mode === "create" ? "New project" : "Edit details"} onClose={onClose} onSubmit={submit} busy={busy} error={err} submit={mode === "create" ? "Create" : "Save"}>
      <Field label="Name" htmlFor="pf-name" error={errs.name}><input id="pf-name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={80} className={inputCls(!!errs.name)} /></Field>
      <Field label="Description" htmlFor="pf-desc"><textarea id="pf-desc" value={v.description} onChange={(e) => set("description", e.target.value)} maxLength={600} rows={4} className={areaCls()} /></Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Start date" htmlFor="pf-s" error={errs.startAt}><input id="pf-s" type="date" value={v.startAt} onChange={(e) => set("startAt", e.target.value)} className={inputCls(!!errs.startAt)} /></Field>
        <Field label="Due date" htmlFor="pf-d" error={errs.dueAt}><input id="pf-d" type="date" value={v.dueAt} onChange={(e) => set("dueAt", e.target.value)} className={inputCls(!!errs.dueAt)} /></Field>
      </div>
      <Field label="Who can see it" htmlFor="pf-vis"><select id="pf-vis" value={v.visibility} onChange={(e) => set("visibility", e.target.value)} className={inputCls()}><option value="COMPANY">Everyone in the company</option><option value="PRIVATE">Only people on the project</option></select></Field>
      {pickOwner && <Field label="Owner" htmlFor="pf-own" hint={mode === "edit" ? "Leave as is to keep the current owner." : undefined}><select id="pf-own" value={v.ownerId} onChange={(e) => set("ownerId", e.target.value)} className={inputCls()}><option value="">{mode === "edit" ? "Keep the current owner" : "Me"}</option>{owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}</select></Field>}
      {teams.length > 0 && (
        <Field label="Teams">
          <ul className="flex flex-wrap gap-2">{teams.map((t) => { const on = v.teamIds.includes(t.id); return <li key={t.id}><button type="button" role="checkbox" aria-checked={on} onClick={() => set("teamIds", on ? v.teamIds.filter((x) => x !== t.id) : [...v.teamIds, t.id])} className={`h-9 rounded-lg px-3.5 text-[14px] transition-colors ${on ? "bg-[#EFEFEF] font-semibold text-[#1F1F1F]" : "bg-[#3A3A3A] text-[#D6D3CA] hover:bg-[#4A4A4A]"}`}>{t.name}</button></li>; })}</ul>
        </Field>
      )}
    </DialogForm>
  );
}