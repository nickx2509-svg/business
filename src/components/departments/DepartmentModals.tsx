"use client";

import { useState } from "react";
import { DialogForm, Field, areaCls, inputCls } from "../ui/Dialog";

type P = { id: string; name: string; role?: string };
type D = { id?: string; name?: string; description?: string; headId?: string | null };
type V = { name: string; description: string; headId: string };

export function DepartmentFormModal({ mode, initial, people, existing, onClose, onSave }: {
  mode: "create" | "edit"; initial?: D; people: P[]; existing: D[]; onClose: () => void; onSave: (v: V) => unknown | Promise<unknown>;
}) {
  const [v, setV] = useState<V>({ name: initial?.name ?? "", description: initial?.description ?? "", headId: initial?.headId ?? "" });
  const [nameErr, setNameErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const heads = people.some((p) => p.role === "MANAGER" || p.role === "ADMIN") ? people.filter((p) => p.role === "MANAGER" || p.role === "ADMIN") : people;

  const submit = async () => {
    const n = v.name.trim();
    if (n.length < 2) return setNameErr("Department name is required");
    if (existing.some((d) => d.id !== initial?.id && (d.name ?? "").toLowerCase() === n.toLowerCase())) return setNameErr("A department with this name already exists");
    setBusy(true);
    try { await onSave({ ...v, name: n }); } finally { setBusy(false); }
  };
  return (
    <DialogForm title={mode === "create" ? "New department" : "Edit details"} onClose={onClose} onSubmit={submit} busy={busy} submit={mode === "create" ? "Create" : "Save"}>
      <Field label="Name" htmlFor="df-name" error={nameErr}><input id="df-name" value={v.name} onChange={(e) => { setV({ ...v, name: e.target.value }); setNameErr(null); }} maxLength={60} className={inputCls(!!nameErr)} /></Field>
      <Field label="Description" htmlFor="df-desc"><textarea id="df-desc" value={v.description} onChange={(e) => setV({ ...v, description: e.target.value })} maxLength={300} rows={4} className={areaCls()} /></Field>
      <Field label="Department head" htmlFor="df-head" hint="Admins and managers can lead a department."><select id="df-head" value={v.headId} onChange={(e) => setV({ ...v, headId: e.target.value })} className={inputCls()}><option value="">No head</option>{heads.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
    </DialogForm>
  );
}