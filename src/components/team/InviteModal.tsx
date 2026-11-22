"use client";

import { useEffect, useState } from "react";
import { Check, Copy, X } from "lucide-react";
import { errorMessage, type CreateData, type SendPayload, type SendResult } from "../../hook/useInvites";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const input =
  "w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13.5px] text-white outline-none transition-colors duration-100 placeholder:text-[#6F6F6F] focus:border-white/25";
const label = "mb-1.5 block text-[12.5px] text-[#A6A6A6]";

type Props = {
  data: CreateData;
  send: (p: SendPayload) => Promise<SendResult>;
  onClose: () => void;
  onDone?: (r: SendResult) => void;
};

export default function InviteModal({ data, send, onClose, onDone }: Props) {
  const [emails, setEmails] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [role, setRole] = useState<"EMPLOYEE" | "MANAGER">("EMPLOYEE");
  const [jobTitle, setJobTitle] = useState("");
  const [deptId, setDeptId] = useState("");
  const [teamId, setTeamId] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SendResult | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  const { seats } = data;
  const left = Math.max(0, seats.max - seats.used);
  const valid = emails.filter((e) => EMAIL.test(e));
  const hasBad = emails.some((e) => !EMAIL.test(e));
  const overSeats = valid.length > left;
  const pct = Math.min(100, ((seats.used + Math.min(valid.length, left)) / Math.max(1, seats.max)) * 100);

  const teamsShown = deptId ? data.teams.filter((t) => t.departmentId === deptId) : data.teams;

  const commit = (raw: string) => {
    const parts = raw.split(/[\s,;]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
    if (!parts.length) return;
    setEmails((l) => Array.from(new Set([...l, ...parts])).slice(0, 20));
    setDraft("");
    setError(null);
  };

  const pickTeam = (id: string) => {
    setTeamId(id);
    const t = data.teams.find((x) => x.id === id);
    if (t?.departmentId) setDeptId(t.departmentId);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (sending) return;
    const all = draft.trim() ? Array.from(new Set([...emails, draft.trim().toLowerCase()])) : emails;
    const ok = all.filter((x) => EMAIL.test(x));
    if (ok.length === 0) return setError("Enter at least one email address.");
    if (ok.length !== all.length) return setError("Remove the addresses that are not valid emails.");
    if (ok.length > left) {
      return setError(left === 0 ? "You have no seats left. Upgrade your plan to invite more people." : `You only have ${left} seat${left === 1 ? "" : "s"} left.`);
    }

    setSending(true);
    setError(null);
    try {
      const r = await send({
        emails: ok,
        role,
        jobTitle: jobTitle.trim() || undefined,
        departmentId: deptId || null,
        teamId: teamId || null,
      });
      setResult(r);
      onDone?.(r);
    } catch (err) {
      setError(errorMessage(err, "Could not send the invites."));
    } finally {
      setSending(false);
    }
  };

  const copy = async (id: string, link: string) => {
    try {
      await navigator.clipboard.writeText(link);
      setCopied(id);
      setTimeout(() => setCopied(null), 1600);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-6">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-label="Invite people" className="relative max-h-[92vh] w-full max-w-[520px] overflow-y-auto rounded-xl border border-white/10 bg-[#191919] text-white">
        {/* Header */}
        <div className="flex h-14 items-center border-b border-white/10 px-5">
          <h2 className="flex-1 text-[14.5px] font-medium">{result ? "Invites ready" : "Invite people"}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-lg text-[#8E8E8E] transition-colors duration-100 hover:bg-white/[0.08] hover:text-white">
            <X size={17} strokeWidth={1.6} />
          </button>
        </div>

        {result ? (
          /* ---------- Result ---------- */
          <div className="space-y-5 px-5 py-5">
            {result.created.length > 0 && (
              <div>
                <p className="mb-2 text-[12.5px] text-[#A6A6A6]">
                  {result.created.length} invite{result.created.length === 1 ? "" : "s"} created. Email delivery is not connected yet, so copy each link and send it yourself.
                </p>
                <ul className="divide-y divide-white/10 rounded-lg border border-white/10">
                  {result.created.map((c) => (
                    <li key={c.id} className="flex items-center gap-3 px-3.5 py-2.5">
                      <span className="min-w-0 flex-1 truncate text-[13.5px]">{c.email}</span>
                      <button type="button" onClick={() => copy(c.id, c.link)} className="flex h-8 items-center gap-1.5 rounded-lg border border-white/15 px-3 text-[12.5px] transition-colors duration-100 hover:bg-white/[0.08]">
                        {copied === c.id ? <Check size={13} strokeWidth={2.2} /> : <Copy size={13} strokeWidth={1.8} />}
                        {copied === c.id ? "Copied" : "Copy link"}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-[12px] leading-5 text-[#7E7E7E]">
                  Links are shown only now and expire in 7 days. Later, use Resend on the Invites tab to get a fresh link.
                </p>
              </div>
            )}
            {result.skipped.length > 0 && (
              <div>
                <p className="mb-2 text-[12.5px] text-[#A6A6A6]">Skipped</p>
                <ul className="divide-y divide-white/10 rounded-lg border border-white/10">
                  {result.skipped.map((s) => (
                    <li key={s.email} className="flex items-center gap-3 px-3.5 py-2 text-[13px]">
                      <span className="min-w-0 flex-1 truncate">{s.email}</span>
                      <span className="text-[12px] text-[#E0A640]">{s.reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <div className="flex justify-end">
              <button type="button" onClick={onClose} className="h-9 rounded-lg bg-white px-4 text-[13.5px] font-medium text-[#161616] transition-opacity duration-100 hover:opacity-90">Done</button>
            </div>
          </div>
        ) : (
          /* ---------- Form ---------- */
          <form onSubmit={submit} noValidate className="space-y-5 px-5 py-5">
            {/* Seats */}
            <div className="rounded-lg border border-white/10 px-3.5 py-3">
              <div className="flex items-center text-[12.5px]">
                <span className="flex-1 text-[#A6A6A6]">Seats on your plan</span>
                <span className="tabular">{seats.used} of {seats.max} used</span>
              </div>
              <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10">
                <div className={`h-full rounded-full ${overSeats || left === 0 ? "bg-[#E0A640]" : "bg-white/70"}`} style={{ width: `${pct}%` }} />
              </div>
            </div>

            {/* Emails */}
            <div>
              <label htmlFor="inv-emails" className={label}>Email addresses</label>
              <div className="flex min-h-[44px] flex-wrap gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] p-2 focus-within:border-white/25">
                {emails.map((e) => {
                  const ok = EMAIL.test(e);
                  return (
                    <span key={e} className={`flex h-7 items-center gap-1 rounded-md pl-2 pr-1 text-[12.5px] ${ok ? "bg-white/[0.10]" : "bg-[#F28B82]/15 text-[#F28B82]"}`}>
                      {e}
                      <button type="button" onClick={() => setEmails((l) => l.filter((x) => x !== e))} aria-label={`Remove ${e}`} className="flex h-5 w-5 items-center justify-center rounded text-[#9A9A9A] hover:text-white">
                        <X size={12} strokeWidth={2} />
                      </button>
                    </span>
                  );
                })}
                <input
                  id="inv-emails"
                  value={draft}
                  onChange={(e) => { setDraft(e.target.value); setError(null); }}
                  onKeyDown={(e) => {
                    if ((e.key === "Enter" || e.key === "," || e.key === " " || e.key === ";") && draft.trim()) {
                      e.preventDefault();
                      commit(draft);
                    } else if (e.key === "Backspace" && !draft && emails.length) {
                      setEmails((l) => l.slice(0, -1));
                    }
                  }}
                  onPaste={(e) => {
                    e.preventDefault();
                    commit(e.clipboardData.getData("text"));
                  }}
                  onBlur={() => commit(draft)}
                  autoFocus
                  placeholder={emails.length ? "" : "name@company.com"}
                  className="h-7 min-w-[160px] flex-1 bg-transparent px-1 text-[13.5px] text-white outline-none placeholder:text-[#6F6F6F]"
                />
              </div>
              <p className="mt-1.5 text-[12px] text-[#7E7E7E]">
                Paste a list or press Enter after each address. Up to 20 at once.
                {valid.length > 0 && ` ${valid.length} ready.`}
                {hasBad && <span className="text-[#F28B82]"> Remove the red ones.</span>}
              </p>
            </div>

            {/* Role */}
            <div>
              <span className={label}>Role</span>
              <div role="radiogroup" aria-label="Role" className="flex gap-0.5 rounded-lg bg-white/[0.06] p-0.5">
                {(data.canInviteManagers ? (["EMPLOYEE", "MANAGER"] as const) : (["EMPLOYEE"] as const)).map((r) => (
                  <button key={r} type="button" role="radio" aria-checked={role === r} onClick={() => setRole(r)}
                    className={`h-8 flex-1 rounded-md text-[13px] transition-colors duration-100 ${role === r ? "bg-white/[0.14] text-white" : "text-[#8E8E8E] hover:text-white"}`}>
                    {r === "EMPLOYEE" ? "Employee" : "Manager"}
                  </button>
                ))}
              </div>
              <p className="mt-1.5 text-[12px] text-[#7E7E7E]">
                {role === "MANAGER"
                  ? `Managers can create tasks, verify proof and lead teams. ${seats.managersUsed} of ${seats.maxManagers} manager seats used.`
                  : data.canInviteManagers
                    ? "Employees do their assigned work and submit proof."
                    : "Managers can invite employees. Only admins can invite managers."}
              </p>
            </div>

            {/* Position */}
            <div>
              <label htmlFor="inv-title" className={label}>Position (optional)</label>
              <input id="inv-title" value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} maxLength={60} placeholder="e.g. Site technician" className={`${input} h-9`} />
            </div>

            {/* Department and team */}
            <div className={`grid gap-3 ${data.departments.length > 0 ? "grid-cols-2" : "grid-cols-1"}`}>
              {data.departments.length > 0 && (
                <div>
                  <label htmlFor="inv-dept" className={label}>Department</label>
                  <select id="inv-dept" value={deptId} onChange={(e) => { setDeptId(e.target.value); setTeamId(""); }} className={`${input} h-9`}>
                    <option value="">None</option>
                    {data.departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label htmlFor="inv-team" className={label}>Team (optional)</label>
                <select id="inv-team" value={teamId} onChange={(e) => pickTeam(e.target.value)} className={`${input} h-9`}>
                  <option value="">No team yet</option>
                  {teamsShown.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>
            </div>

            {error && <p role="alert" className="text-[12.5px] text-[#F28B82]">{error}</p>}

            <div className="flex items-center justify-end gap-2 border-t border-white/10 pt-4">
              <button type="button" onClick={onClose} className="h-9 rounded-lg px-3.5 text-[13.5px] text-[#B5B5B5] transition-colors duration-100 hover:bg-white/[0.07] hover:text-white">Cancel</button>
              <button type="submit" disabled={sending || valid.length === 0 || hasBad} className="h-9 rounded-lg bg-white px-4 text-[13.5px] font-medium text-[#161616] transition-opacity duration-100 hover:opacity-90 disabled:opacity-40">
                {sending ? "Sending…" : `Send invite${valid.length > 1 ? `s (${valid.length})` : ""}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}