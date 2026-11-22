"use client";

import { useState } from "react";
import { X } from "lucide-react";
import { Modal, field } from "../team/teamUi";
import { projectApi, type ProjectInput } from "../../hook/projects/useProjects";
import { toFailure } from "../../lib/api/api-client";
import { STATUS_LABEL } from "./projectUi";

type Props = {
  mode: "create" | "edit";
  id?: string;
  initial?: { name: string; description: string; startAt: string; dueAt: string; visibility: string; status: string; ownerId: string; teamIds: string[] };
  teams: { id: string; name: string }[];
  owners: { id: string; name: string }[];
  pickOwner: boolean;
  onClose: () => void;
  onDone: (id: string) => void;
};

const label = "mb-2 block text-[16px] text-fg-secondary";

export default function ProjectForm({ mode, id, initial, teams, owners, pickOwner, onClose, onDone }: Props) {
  const [v, setV] = useState(initial ?? { name: "", description: "", startAt: "", dueAt: "", visibility: "COMPANY", status: "ACTIVE", ownerId: "", teamIds: [] as string[] });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const set = (k: string, val: unknown) => { setV((c) => ({ ...c, [k]: val })); setErrors({}); };
  const toggleTeam = (t: string) => set("teamIds", v.teamIds.includes(t) ? v.teamIds.filter((x) => x !== t) : [...v.teamIds, t]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (busy) return;
    if (v.name.trim().length < 2) return setErrors({ name: "Enter a name of at least 2 characters." });
    if (!v.dueAt) return setErrors({ dueAt: "Choose a due date." });
    setBusy(true);
    const body: ProjectInput = { name: v.name, description: v.description, dueAt: v.dueAt, visibility: v.visibility, teamIds: v.teamIds };
    if (v.startAt) body.startAt = v.startAt;
    if (pickOwner && v.ownerId) body.ownerId = v.ownerId;
    try {
      if (mode === "create") onDone((await projectApi.create(body)).id);
      else { await projectApi.update(id!, { ...body, status: v.status }); onDone(id!); }
    } catch (err) {
      const f = toFailure(err);
      setErrors(Object.keys(f.fields).length ? f.fields : { form: f.message });
      setBusy(false);
    }
  };

  return (
    <Modal label={mode === "create" ? "New project" : "Edit project"} onClose={onClose} size="md">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-7">
        <h2 className="flex-1 text-[22px] font-semibold text-fg">{mode === "create" ? "New project" : "Edit project"}</h2>
        <button type="button" onClick={onClose} aria-label="Close" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={20} strokeWidth={1.6} /></button>
      </div>
      <form onSubmit={submit} noValidate className="min-h-0 flex-1 space-y-6 overflow-y-auto px-7 py-7">
        <div>
          <label htmlFor="pf-name" className={label}>Project name</label>
          <input id="pf-name" value={v.name} onChange={(e) => set("name", e.target.value)} maxLength={60} autoFocus placeholder="e.g. Warehouse move" className={`${field} h-12 text-[17px]`} />
          {errors.name && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.name}</p>}
        </div>
        <div>
          <label htmlFor="pf-desc" className={label}>What is it for?</label>
          <textarea id="pf-desc" value={v.description} onChange={(e) => set("description", e.target.value)} rows={3} maxLength={300} className={`${field} resize-none py-3 text-[16px]`} />
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div><label htmlFor="pf-start" className={label}>Start date</label><input id="pf-start" type="date" value={v.startAt} onChange={(e) => set("startAt", e.target.value)} className={`${field} h-12 text-[16px]`} /></div>
          <div>
            <label htmlFor="pf-due" className={label}>Due date</label>
            <input id="pf-due" type="date" value={v.dueAt} onChange={(e) => set("dueAt", e.target.value)} className={`${field} h-12 text-[16px]`} />
            {errors.dueAt && <p role="alert" className="mt-2 text-[15px] text-danger">{errors.dueAt}</p>}
          </div>
        </div>
        {mode === "edit" && (
          <div>
            <label htmlFor="pf-status" className={label}>Status</label>
            <select id="pf-status" value={v.status} onChange={(e) => set("status", e.target.value)} className={`${field} h-12 text-[16px]`}>
              {Object.entries(STATUS_LABEL).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
            </select>
          </div>
        )}
        {pickOwner && owners.length > 0 && (
          <div>
            <label htmlFor="pf-owner" className={label}>Owner</label>
            <select id="pf-owner" value={v.ownerId} onChange={(e) => set("ownerId", e.target.value)} className={`${field} h-12 text-[16px]`}>
              <option value="">{mode === "create" ? "Me" : "Keep the current owner"}</option>
              {owners.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
            </select>
          </div>
        )}
        {teams.length > 0 && (
          <div>
            <span className={label}>Teams working on it</span>
            <div className="flex flex-wrap gap-2">
              {teams.map((t) => {
                const on = v.teamIds.includes(t.id);
                return <button key={t.id} type="button" aria-pressed={on} onClick={() => toggleTeam(t.id)} className={`h-10 rounded-lg border px-4 text-[15px] ${on ? "border-olive bg-olive-soft text-olive" : "border-line text-fg-muted hover:text-fg"}`}>{t.name}</button>;
              })}
            </div>
          </div>
        )}
        <div>
          <span className={label}>Who can see it</span>
          <div role="radiogroup" aria-label="Visibility" className="grid grid-cols-2 gap-0.5 rounded-lg bg-inset p-1">
            {([["COMPANY", "Everyone in the company"], ["PRIVATE", "Only people on it"]] as const).map(([k, l]) => (
              <button key={k} type="button" role="radio" aria-checked={v.visibility === k} onClick={() => set("visibility", k)} className={`h-11 rounded-md text-[15px] ${v.visibility === k ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"}`}>{l}</button>
            ))}
          </div>
        </div>
        {errors.form && <p role="alert" className="text-[15px] text-danger">{errors.form}</p>}
        <div className="flex justify-end gap-3 border-t border-line pt-5">
          <button type="button" onClick={onClose} className="h-12 rounded-lg px-5 text-[16px] text-fg-secondary hover:bg-hover hover:text-fg">Cancel</button>
          <button type="submit" disabled={busy} className="h-12 rounded-lg bg-fg px-6 text-[16px] font-medium text-app hover:opacity-90 disabled:opacity-50">{busy ? "Saving…" : mode === "create" ? "Create project" : "Save changes"}</button>
        </div>
      </form>
    </Modal>
  );
}