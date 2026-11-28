"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { HL } from "../tasks/taskMarks";
import { get, patch, toFailure } from "../../lib/api/api-client";
import type { Role } from "./teamData";

const MUTED = "text-[#7F7A69]";
const RUNGS: { id: Role; name: string; line: string; can: string[] }[] = [
  { id: "EMPLOYEE", name: "Employee", line: "Does the work and shows the proof.", can: ["Works on assigned tasks and submits proof", "Messages people and joins meetings", "Sees only their own work"] },
  { id: "MANAGER", name: "Manager", line: "Leads a team and approves work.", can: ["Creates tasks and projects", "Approves proof from other people", "Leads teams and sees team reports"] },
  { id: "ADMIN", name: "Admin", line: "Runs the whole company.", can: ["Full access to every part of the company", "Manages roles, departments and billing", "Can never be left without one admin"] },
];
type Impact = { teams: string[]; departments: string[]; projects: string[] };

export default function RoleLadder({ personId, name, current, editable, locked, onChanged }: {
  personId: string; name: string; current: Role; editable: boolean; locked?: string; onChanged: (msg: string) => void;
}) {
  const [pick, setPick] = useState<Role>(current);
  const [impact, setImpact] = useState<Impact | null>(null);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  useEffect(() => { setPick(current); setImpact(null); setSure(false); setErr(null); }, [current]);

  /* ask the server what a change would do before it is made */
  useEffect(() => {
    if (!editable || pick === current) { setImpact(null); return; }
    let stale = false;
    get<Impact>(`/api/people/${personId}/impact?role=${pick}`).then((r) => !stale && setImpact(r)).catch((e) => !stale && setErr(toFailure(e).message));
    return () => { stale = true; };
  }, [pick, current, personId, editable]);

  const changed = pick !== current;
  const affects = impact && (impact.teams.length || impact.departments.length || impact.projects.length);
  const needsSure = pick === "ADMIN" && changed;

  const apply = async () => {
    setBusy(true); setErr(null);
    try { await patch(`/api/people/${personId}`, { role: pick }); onChanged(`${name} is now ${pick.toLowerCase()}`); }
    catch (e) { setErr(toFailure(e).message); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <ol className="relative">
        <span aria-hidden="true" className="absolute bottom-6 left-[11px] top-6 w-px bg-[var(--line-strong,#404040)]" />
        {RUNGS.map((r) => {
          const isCur = r.id === current, isPick = r.id === pick;
          return (
            <li key={r.id} className="relative pb-7 last:pb-0">
              <button type="button" disabled={!editable || !!locked} onClick={() => { setPick(r.id); setSure(false); setErr(null); }} aria-pressed={isPick}
                className={`group grid w-full grid-cols-[24px_1fr] gap-x-5 text-left ${editable && !locked ? "cursor-pointer" : "cursor-default"}`}>
                <span className="relative mt-1 flex h-6 w-6 items-center justify-center">
                  {r.id === "ADMIN" && <span aria-hidden="true" className="absolute inset-0 rounded-full border" style={{ borderColor: isPick || isCur ? HL.blue : "#4A4A48" }} />}
                  <span className="h-3 w-3 rounded-full border-2 transition-colors" style={{ borderColor: isPick || isCur ? HL.blue : "#5A5D61", background: isPick ? HL.blue : "var(--app, #1c1c1c)" }} />
                </span>
                <span className={`block rounded-xl px-1 py-0.5 transition-colors ${editable && !locked ? "group-hover:bg-hover" : ""}`}>
                  <span className="flex items-baseline gap-3"><span className="text-[17px] font-semibold text-fg">{r.name}</span>{isCur && <span className={`text-[12.5px] ${MUTED}`}>Current</span>}{r.id === "ADMIN" && <span className="text-[12.5px]" style={{ color: HL.blue }}>Full control</span>}</span>
                  <span className={`mt-0.5 block text-[14px] ${MUTED}`}>{r.line}</span>
                  {isPick && <ul className="mt-3 space-y-1.5">{r.can.map((c) => <li key={c} className="flex items-start gap-2.5 text-[14px] text-fg"><Check size={15} strokeWidth={2.4} className="mt-0.5 shrink-0" style={{ color: HL.blue }} />{c}</li>)}</ul>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {locked && <p className={`mt-5 text-[14px] ${MUTED}`}>{locked}</p>}

      {changed && (
        <div className="mt-6 border-t border-line pt-5">
          {affects ? (
            <div className="text-[14px] leading-6">
              <p className="font-medium text-fg">This will change:</p>
              <ul className={`mt-2 space-y-1 ${MUTED}`}>
                {impact!.teams.length > 0 && <li>{name} stops leading <span className="text-fg">{impact!.teams.join(", ")}</span>. Each team will need a new lead.</li>}
                {impact!.departments.length > 0 && <li>{name} stops heading <span className="text-fg">{impact!.departments.join(", ")}</span>.</li>}
                {impact!.projects.length > 0 && <li>Ownership of <span className="text-fg">{impact!.projects.join(", ")}</span> moves to you. {name} stays on the project.</li>}
              </ul>
            </div>
          ) : <p className={`text-[14px] ${MUTED}`}>{impact ? "Nothing else changes. Access updates the next time they open ARGUS." : "Checking what would change…"}</p>}

          {needsSure && (
            <label className="mt-4 flex cursor-pointer items-start gap-3 text-[14px] text-fg">
              <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-1 h-4 w-4" />
              <span>I understand that {name} will have full control of the company, including people, billing and data.</span>
            </label>
          )}
          {err && <p role="alert" className="mt-4 text-[14px]" style={{ color: HL.rose }}>{err}</p>}
          <div className="mt-5 flex gap-2">
            <button type="button" disabled={busy || !impact || (needsSure && !sure)} onClick={apply} className="btn-solid">{busy ? "Applying…" : `Make ${RUNGS.find((r) => r.id === pick)!.name}`}</button>
            <button type="button" onClick={() => { setPick(current); setImpact(null); setErr(null); }} className="btn-quiet">Cancel</button>
          </div>
        </div>
      )}
      {!changed && err && <p role="alert" className="mt-4 text-[14px]" style={{ color: HL.rose }}>{err}</p>}
    </div>
  );
}