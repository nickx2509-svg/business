"use client";

import { useState } from "react";
import { DialogForm, Field, areaCls, inputCls } from "../ui/Dialog";

type Opt = { id: string; name: string };
type V = { name: string; description: string; departmentId: string; leadId: string };

export default function TeamForm({ mode, initial, departments, leads, canPickDepartment, canPickLead, onClose, onSave }: {
  mode: "create" | "edit"; initial?: Partial<V>; departments: Opt[]; leads: Opt[]; canPickDepartment: boolean; canPickLead: boolean; onClose: () => void; onSave: (v: V) => Promise<string | null>;
}) {
  const [v, setV] = useState<V>({ name: initial?.name ?? "", description: initial?.description ?? "", departmentId: initial?.departmentId ?? "", leadId: initial?.leadId ?? "" });
  const [nameErr, setNameErr] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (v.name.trim().length < 2) return setNameErr("Team name is required");
    setBusy(true); setErr(null);
    const e = await onSave({ ...v, name: v.name.trim() });
    if (e) { setErr(e); setBusy(false); }
  };
  return (
    <DialogForm title={mode === "create" ? "New team" : "Edit details"} onClose={onClose} onSubmit={submit} busy={busy} error={err} submit={mode === "create" ? "Create" : "Save"}>
      <Field label="Name" htmlFor="tf-name" error={nameErr}><input id="tf-name" value={v.name} onChange={(e) => { setV({ ...v, name: e.target.value }); setNameErr(null); }} maxLength={60} className={inputCls(!!nameErr)} /></Field>
      <Field label="Description" htmlFor="tf-desc"><textarea id="tf-desc" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={300} rows={4} className={areaCls()} /></Field>
      {canPickDepartment && <Field label="Department" htmlFor="tf-dep"><select id="tf-dep" value={v.departmentId} onChange={(e) => setV({ ...v, departmentId: e.target.value })} className={inputCls()}><option value="">No department</option>{departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>}
      {canPickLead && <Field label="Team lead" htmlFor="tf-lead"><select id="tf-lead" value={v.leadId} onChange={(e) => setV({ ...v, leadId: e.target.value })} className={inputCls()}><option value="">No lead</option>{leads.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>}
    </DialogForm>
  );
}