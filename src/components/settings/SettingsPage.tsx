"use client";

import { useCallback, useEffect, useState } from "react";
import SlidingTabs from "../ui/SlidingTabs";
import AuditPanel from "./AuditPanel";
import { del, get, patch, post, toFailure } from "../../lib/api/api-client";

type Me = { id: string; name: string; email: string; role: string; jobTitle: string; company: { name: string; slug: string; plan: string } };
type Sess = { id: string; device?: string; userAgent?: string; ip?: string; lastUsedAt?: string; current?: boolean };
const MUTED = "text-[#7F7A69]";
const field = "h-11 w-full max-w-md rounded-lg bg-[#2A2A2A] px-3.5 text-[15px] text-fg outline-none placeholder:text-[#7F7A69] focus:ring-2 focus:ring-[#257DE0]";
const lbl = `mb-1.5 block text-[13.5px] ${MUTED}`;
const PREFS: [string, string, string][] = [["tasks", "Tasks", "Assignments, approvals, comments and due dates"], ["projects", "Projects", "Being added to a project and status changes"], ["teams", "Teams", "Being added to a team"], ["people", "People", "Role changes and invites accepted"], ["meetings", "Meetings", "Invites, cancellations and reminders"]];

function useToast() {
  const [t, set] = useState<string | null>(null);
  useEffect(() => { if (!t) return; const x = setTimeout(() => set(null), 3000); return () => clearTimeout(x); }, [t]);
  return [t, set] as const;
}

export default function SettingsPage({ slug }: { slug: string }) {
  const [me, setMe] = useState<Me | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [tab, setTab] = useState("profile");
  const [toast, say] = useToast();
  useEffect(() => { get<Me>("/api/me").then(setMe).catch((e) => setErr(toFailure(e).message)); }, []);

  if (err) return <div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[16px] text-fg">Could not load settings</p><p className={`mt-1 text-[14px] ${MUTED}`}>{err}</p></div>;
  if (!me) return <div className="page-width px-5 pt-3 md:px-8" aria-busy="true"><div className="mb-8 h-10 w-40 animate-pulse rounded bg-active" /><div className="h-48 animate-pulse rounded bg-active/60" /></div>;
  const admin = me.role === "ADMIN";

  return (
    <div className="page-width page-pad px-5 pb-24 pt-3 md:px-8">
      <h1 className="text-[24px] font-semibold tracking-tight text-fg">Settings</h1>
      <p className={`mb-8 mt-1.5 text-[14.5px] ${MUTED}`}>{me.company.name} · {me.email}</p>
      <div className="mb-10 overflow-x-auto"><SlidingTabs label="Settings sections" value={tab} onChange={setTab}
        items={[{ id: "profile", label: "Profile" }, { id: "security", label: "Security" }, { id: "notifications", label: "Notifications" }, ...(admin ? [{ id: "company", label: "Company" }, { id: "audit", label: "Audit log" }] : []), { id: "data", label: "Your data" }]} /></div>

      {tab === "profile" && <Profile me={me} onSaved={(m) => { setMe(m); say("Profile saved"); }} />}
      {tab === "security" && <Security say={say} />}
      {tab === "notifications" && <Notifications say={say} />}
      {tab === "company" && admin && <Company me={me} slug={slug} onSaved={(m) => { setMe(m); say("Company saved"); }} />}
      {tab === "audit" && admin && <AuditPanel />}
      {tab === "data" && <Data />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </div>
  );
}

function Profile({ me, onSaved }: { me: Me; onSaved: (m: Me) => void }) {
  const [name, setName] = useState(me.name);
  const [e, setE] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-5" noValidate onSubmit={async (ev) => { ev.preventDefault(); setBusy(true); setE(null); try { onSaved(await patch<Me>("/api/me", { name })); } catch (x) { setE(toFailure(x).message); } setBusy(false); }}>
      <div><label htmlFor="s-name" className={lbl}>Full name</label><input id="s-name" value={name} onChange={(x) => setName(x.target.value)} maxLength={60} className={field} /></div>
      <div><span className={lbl}>Email</span><p className="text-[15px] text-fg">{me.email}</p></div>
      <div><span className={lbl}>Role</span><p className="text-[15px] text-fg">{me.role.charAt(0) + me.role.slice(1).toLowerCase()}{me.jobTitle && ` · ${me.jobTitle}`}</p><p className={`mt-1 text-[13px] ${MUTED}`}>Your position and role are set by an admin.</p></div>
      {e && <p role="alert" className="text-[14px] text-[#DE6E78]">{e}</p>}
      <button type="submit" disabled={busy || name.trim() === me.name} className="btn-solid">{busy ? "Saving…" : "Save"}</button>
    </form>
  );
}

function Security({ say }: { say: (m: string) => void }) {
  const [cur, setCur] = useState(""); const [nw, setNw] = useState(""); const [e, setE] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  const [sess, setSess] = useState<Sess[] | null>(null);
  const load = useCallback(() => { get<{ sessions: Sess[] }>("/api/auth/sessions").then((r) => setSess(r.sessions)).catch(() => setSess([])); }, []);
  useEffect(() => { load(); }, [load]);
  return (
    <div className="space-y-14">
      <section>
        <h2 className="mb-1 text-[17px] font-semibold text-fg">Password</h2>
        <p className={`mb-5 text-[14px] ${MUTED}`}>Changing it signs you out of your other devices.</p>
        <form className="space-y-4" noValidate onSubmit={async (ev) => { ev.preventDefault(); setBusy(true); setE(null); try { await post("/api/auth/password/change", { currentPassword: cur, newPassword: nw }); setCur(""); setNw(""); say("Password changed"); load(); } catch (x) { setE(toFailure(x).message); } setBusy(false); }}>
          <div><label htmlFor="s-cur" className={lbl}>Current password</label><input id="s-cur" type="password" autoComplete="current-password" value={cur} onChange={(x) => setCur(x.target.value)} className={field} /></div>
          <div><label htmlFor="s-new" className={lbl}>New password</label><input id="s-new" type="password" autoComplete="new-password" value={nw} onChange={(x) => setNw(x.target.value)} className={field} /></div>
          {e && <p role="alert" className="text-[14px] text-[#DE6E78]">{e}</p>}
          <button type="submit" disabled={busy || !cur || !nw} className="btn-solid">{busy ? "Changing…" : "Change password"}</button>
        </form>
      </section>
      <section>
        <div className="mb-4 flex items-center gap-3"><h2 className="flex-1 text-[17px] font-semibold text-fg">Where you are signed in</h2>
          <button type="button" onClick={async () => { try { await post("/api/auth/logout-all"); window.location.assign("/auth/login"); } catch (x) { say(toFailure(x).message); } }} className="btn-quiet">Sign out everywhere</button></div>
        {sess === null ? <div className="h-20 animate-pulse rounded bg-active/60" /> : sess.length === 0 ? <p className={`text-[14.5px] ${MUTED}`}>No other sessions found.</p> : (
          <ul className="divide-y divide-line border-y border-line">{sess.map((s) => (
            <li key={s.id} className="flex items-center gap-4 py-4"><span className="min-w-0 flex-1"><span className="block truncate text-[15px] text-fg">{s.device || s.userAgent || "Browser"}{s.current && <span className="ml-2.5 text-[12.5px] text-[#70B8FE]">This device</span>}</span><span className={`text-[13px] ${MUTED}`} suppressHydrationWarning>{s.ip && `${s.ip} · `}{s.lastUsedAt && `Last active ${new Date(s.lastUsedAt).toLocaleString()}`}</span></span>
              {!s.current && <button type="button" onClick={async () => { try { await del(`/api/auth/sessions/${s.id}`); load(); say("Signed out"); } catch (x) { say(toFailure(x).message); } }} className="btn-quiet">Sign out</button>}</li>))}</ul>)}
      </section>
    </div>
  );
}

function Notifications({ say }: { say: (m: string) => void }) {
  const [p, setP] = useState<Record<string, boolean> | null>(null);
  useEffect(() => { get<Record<string, boolean>>("/api/me/preferences").then(setP).catch(() => setP({})); }, []);
  if (!p) return <div className="h-40 animate-pulse rounded bg-active/60" />;
  return (
    <div><p className={`mb-5 text-[14px] ${MUTED}`}>Choose which alerts reach your bell and Inbox.</p>
      <ul className="max-w-xl divide-y divide-line border-y border-line">{PREFS.map(([k, l, d]) => { const on = p[k] !== false; return (
        <li key={k}><button type="button" role="switch" aria-checked={on} onClick={async () => { setP({ ...p, [k]: !on }); try { await patch("/api/me/preferences", { [k]: !on }); } catch (x) { setP({ ...p, [k]: on }); say(toFailure(x).message); } }} className="flex w-full items-center gap-4 py-4 text-left">
          <span className="min-w-0 flex-1"><span className="block text-[15.5px] font-medium text-fg">{l}</span><span className={`block text-[13.5px] ${MUTED}`}>{d}</span></span>
          <span aria-hidden="true" className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${on ? "bg-[#70B8FE]" : "bg-[#4F4F4F]"}`}><span className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${on ? "left-6" : "left-1"}`} /></span></button></li>); })}</ul></div>
  );
}

function Company({ me, slug, onSaved }: { me: Me; slug: string; onSaved: (m: Me) => void }) {
  const [name, setName] = useState(me.company.name); const [e, setE] = useState<string | null>(null); const [busy, setBusy] = useState(false);
  return (
    <form className="space-y-5" noValidate onSubmit={async (ev) => { ev.preventDefault(); setBusy(true); setE(null); try { onSaved(await patch<Me>("/api/company", { name })); } catch (x) { setE(toFailure(x).message); } setBusy(false); }}>
      <div><label htmlFor="s-co" className={lbl}>Company name</label><input id="s-co" value={name} onChange={(x) => setName(x.target.value)} maxLength={80} className={field} /></div>
      <div><span className={lbl}>Workspace address</span><p className="text-[15px] text-fg">/{slug}</p><p className={`mt-1 text-[13px] ${MUTED}`}>The address stays fixed so existing links keep working.</p></div>
      <div><span className={lbl}>Plan</span><p className="text-[15px] text-fg">{me.company.plan === "PRO" ? "Pro" : "Free"} · <a href={`/${slug}/billing`} className="text-[#70B8FE] hover:underline">Manage billing</a></p></div>
      {e && <p role="alert" className="text-[14px] text-[#DE6E78]">{e}</p>}
      <button type="submit" disabled={busy || name.trim() === me.company.name} className="btn-solid">{busy ? "Saving…" : "Save"}</button>
    </form>
  );
}

function Data() {
  return (
    <div className="max-w-xl"><h2 className="mb-1 text-[17px] font-semibold text-fg">Download your data</h2>
      <p className={`mb-5 text-[14.5px] leading-6 ${MUTED}`}>A file with your profile, the tasks you created or were assigned, and your notifications. Private messages are not included.</p>
      <a href="/api/me/export" className="btn-solid inline-flex">Download my data</a>
      <p className={`mt-8 text-[13.5px] leading-6 ${MUTED}`}>To close your account or delete your data, ask your company admin. A self-service deletion flow is planned.</p></div>
  );
}