"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Modal, field } from "./teamUi";

type Opt = { id: string; name: string };
type Props = {
  mode: "create" | "edit";
  initial?: { name: string; description: string; departmentId: string; leadId: string };
  departments: Opt[];          // create: allowed departments. edit: all (admin only)
  leads: Opt[];                // admin only
  canPickDepartment: boolean;
  canPickLead: boolean;
  onClose: () => void;
  onSave: (v: { name: string; description: string; departmentId: string; leadId: string }) => Promise<string | null>; // returns an error text, or null when saved
};

export default function TeamForm({ mode, initial, departments, leads, canPickDepartment, canPickLead, onClose, onSave }: Props) {
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [departmentId, setDepartmentId] = useState(initial?.departmentId ?? "");
  const [leadId, setLeadId] = useState(initial?.leadId ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (name.trim().length < 2) return setError("Enter a team name of at least 2 characters.");
    setBusy(true);
    const err = await onSave({ name, description, departmentId, leadId });
    if (err) { setError(err); setBusy(false); }
  };

  const label = "mb-2 block text-[15px] text-fg-secondary";
  return (
    <Modal label={mode === "create" ? "New team" : "Edit team"} onClose={onClose}>
      <div className="flex h-14 items-center border-b border-line px-6">
        <h2 className="flex-1 text-[17px] font-semibold text-fg">{mode === "create" ? "New team" : "Edit team"}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={19} strokeWidth={1.6} /></button>
      </div>
      <form onSubmit={submit} noValidate className="space-y-5 px-6 py-6">
        <div>
          <label htmlFor="tf-name" className={label}>Team name</label>
          <input id="tf-name" value={name} onChange={(e) => { setName(e.target.value); setError(null); }} maxLength={60} autoFocus placeholder="e.g. Night shift" className={`${field} h-11 text-[16px]`} />
        </div>
        <div>
          <label htmlFor="tf-desc" className={label}>What does this team do?</label>
          <textarea id="tf-desc" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} maxLength={200} className={`${field} resize-none py-2.5 text-[16px]`} />
        </div>
        {(canPickDepartment || canPickLead) && (
          <div className={`grid gap-4 ${canPickDepartment && canPickLead ? "sm:grid-cols-2" : ""}`}>
            {canPickDepartment && (
              <div>
                <label htmlFor="tf-dept" className={label}>Department</label>
                <select id="tf-dept" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)} className={`${field} h-11 text-[16px]`}>
                  <option value="">No department</option>
                  {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
            )}
            {canPickLead && (
              <div>
                <label htmlFor="tf-lead" className={label}>Team lead</label>
                <select id="tf-lead" value={leadId} onChange={(e) => setLeadId(e.target.value)} className={`${field} h-11 text-[16px]`}>
                  <option value="">No lead yet</option>
                  {leads.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
                </select>
              </div>
            )}
          </div>
        )}
        {mode === "create" && !canPickLead && <p className="text-[14px] text-fg-muted">You will be the lead of this team.</p>}
        {error && <p role="alert" className="text-[15px] text-danger">{error}</p>}
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="h-11 rounded-lg px-4 text-[15px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
          <button type="submit" disabled={busy} className="h-11 rounded-lg bg-fg px-5 text-[15px] font-medium text-app hover:opacity-90 disabled:opacity-50">{busy ? "Saving…" : mode === "create" ? "Create team" : "Save changes"}</button>
        </div>
      </form>
    </Modal>
  );
}