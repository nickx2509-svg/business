"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import HeaderActions from "../Layout/HeaderActions";
import RoleLadder from "./RoleLadder";
import { Avatar } from "./teamUi";
import { HL } from "../tasks/taskMarks";
import { ROLE_LABEL, type Role } from "./teamData";
import { usePerson } from "../../hook/people/usePerson";
import { useMe } from "../../hook/auth/useAuth";
import { patch, toFailure } from "../../lib/api/api-client";
import { DialogForm, Field, inputCls } from "../ui/Dialog";
import { usePresence } from "../../hook/presence/usePresence";

const MUTED = "text-[#7F7A69]";
const when = (iso: string | null) => (iso ? new Intl.DateTimeFormat(undefined, { day: "numeric", month: "short", year: "numeric" }).format(new Date(iso)) : "—");

function EditPerson({ id, jobTitle, onClose, onSaved }: { id: string; jobTitle: string; onClose: () => void; onSaved: () => void }) {
  const [t, setT] = useState(jobTitle); 
  const [err, setErr] = useState<string | null>(null); 
  const [busy, setBusy] = useState(false);
  
  return (
    <DialogForm 
      title="Edit details" 
      onClose={onClose} 
      busy={busy} 
      error={err} 
      onSubmit={async () => { 
        setBusy(true); 
        try { 
          await patch(`/api/people/${id}`, { jobTitle: t }); 
          onSaved(); 
        } catch (e) { 
          setErr(toFailure(e).message); 
          setBusy(false); 
        } 
      }}
    >
      <Field label="Position" htmlFor="ep-t" hint="Shown on the directory and in chats. Roles are changed under Access.">
        <input id="ep-t" value={t} onChange={(e) => setT(e.target.value)} maxLength={60} className={inputCls()} />
      </Field>
    </DialogForm>
  );
}

export default function PersonDetailPage({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const { me, role } = useMe();
  const pres = usePresence(id);
  const [tick, setTick] = useState(0);
  const p = usePerson(`${id}`, tick);
  const x = p.person;
  const isAdmin = role === "ADMIN";
  const isSelf = !!me && me.user.id === id;
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3200); return () => clearTimeout(t); }, [toast]);

  const refresh = () => setTick((n) => n + 1);
  const act = async (fn: () => Promise<unknown>, ok: string) => { try { await fn(); setToast(ok); refresh(); return true; } catch (e) { setToast(toFailure(e).message); return false; } };

  const Header = (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-app px-4 md:px-6">
      <button type="button" onClick={() => router.push(`/${slug}/people`)} aria-label="Back to people" className={`flex h-9 w-9 items-center justify-center rounded-lg ${MUTED} transition-colors hover:bg-[#303030] hover:text-fg`}><ArrowLeft size={19} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14.5px]">
        <Link href={`/${slug}/people`} className={`${MUTED} hover:text-fg`}>People</Link><span className="text-[#5A5D61]">/</span>
        <span className="truncate font-medium text-fg">{x ? x.name : "…"}</span>
      </nav>
      <span className="flex-1" /><HeaderActions detail />
    </div>
  );

  if (p.loading && !x) return <>{Header}<div className="page-width px-5 pt-10 md:px-8" aria-busy="true"><div className="h-10 w-72 animate-pulse rounded bg-active" /><div className="mt-8 h-40 animate-pulse rounded bg-active/60" /></div></>;
  if (p.error || !x) return <>{Header}<div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[17px] text-fg">{p.error ?? "Person not found."}</p><Link href={`/${slug}/people`} className="btn-solid mt-6 inline-flex">Back to people</Link></div></>;

  const live = pres.isOnline(x.id) || x.online;
  const inactive = x.status === "INACTIVE";
  const lockedNote = isSelf ? "You cannot change your own role." : inactive ? "Reactivate this person before changing their role." : undefined;

  return (
    <>
      {Header}
      <div className="page-width page-pad px-5 pb-24 pt-10 md:px-8">
        <div className="flex items-start gap-5">
          <Avatar name={x.name} size={64} online={live} />
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-fg">{x.name}{isSelf && <span className={`ml-3 text-[15px] font-normal ${MUTED}`}>you</span>}</h1>
            {editing ? (
              <EditPerson 
                id={x.id} 
                jobTitle={x.jobTitle || ""} 
                onClose={() => setEditing(false)} 
                onSaved={() => { 
                  setEditing(false); 
                  setToast("Position updated"); 
                  refresh(); 
                }} 
              />
            ) : (
              <p className={`mt-1.5 flex items-center gap-2 text-[16px] ${x.jobTitle ? "text-fg" : MUTED}`}>{x.jobTitle || "No position set"}
                {isAdmin && <button type="button" onClick={() => setEditing(true)} aria-label="Edit position" className={`flex h-8 w-8 items-center justify-center rounded-lg ${MUTED} hover:bg-[#303030] hover:text-fg`}><Pencil size={15} /></button>}</p>
            )}
            {inactive && <p className="mt-2 text-[14px]" style={{ color: HL.amber }}>Inactive. This person cannot sign in to this workspace.</p>}
          </div>
        </div>

        <dl className="mt-10 grid grid-cols-2 gap-x-10 gap-y-5 border-y border-line py-6 sm:grid-cols-4">
          {[
            ["Role", ROLE_LABEL[x.role as Role]], 
            ["Department", x.department?.name ?? "None"], 
            ["Joined", when(x.joinedAt)], 
            ["Last active", live ? "Active now" : when(pres.lastSeen(x.id) ?? x.lastActiveAt)]
          ].map(([k, v]) => (
            <div key={k}><dt className={`text-[12.5px] ${MUTED}`}>{k}</dt><dd className="mt-1 text-[17px] font-semibold text-fg">{v}</dd></div>
          ))}
        </dl>

        <div className="mt-12 grid gap-14 lg:grid-cols-2">
          <section>
            <h2 className="mb-1 text-[17px] font-semibold text-fg">Access</h2>
            <p className={`mb-6 text-[14px] ${MUTED}`}>{isAdmin ? "Choose what this person can do. You will see what changes before it is applied." : "What this person can do in the company."}</p>
            <RoleLadder personId={x.id} name={x.name.split(" ")[0]} current={x.role as Role} editable={isAdmin && !isSelf && !inactive} locked={isAdmin ? lockedNote : undefined}
              onChanged={(m) => { setToast(m); refresh(); }} />
          </section>

          <div className="space-y-12">
            <section>
              <h2 className="mb-3 text-[17px] font-semibold text-fg">Teams</h2>
              {x.teams.length === 0 ? <p className={`text-[14.5px] ${MUTED}`}>Not on any team.</p> : (
                <ul className="divide-y divide-line border-y border-line">{x.teams.map((t) => <li key={t.id}><Link href={`/${slug}/team/${t.id}`} className="flex items-center justify-between py-3.5 text-[15px] text-fg transition-colors hover:text-[#70B8FE]">{t.name}<span className={`text-[13px] ${MUTED}`}>View</span></Link></li>)}</ul>
              )}
            </section>
            {x.email && <section><h2 className="mb-3 text-[17px] font-semibold text-fg">Contact</h2><a href={`mailto:${x.email}`} className="text-[15px] text-fg hover:underline">{x.email}</a>
              <div className="mt-4 flex gap-2"><Link href={`/${slug}/tasks?new=1`} className="btn-solid">Assign a task</Link><Link href={`/${slug}/messenger`} className="btn-quiet">Message</Link></div></section>}

            {isAdmin && !isSelf && (
              <section className="border-t border-line pt-8">
                <h2 className="mb-1 text-[17px] font-semibold text-fg">{inactive ? "Reactivate" : "Deactivate"}</h2>
                <p className={`mb-4 text-[14px] leading-6 ${MUTED}`}>{inactive ? "Restores access. This uses a seat." : "Ends their access immediately. Their work and history are kept."}</p>
                {confirm ? (
                  <div className="flex items-center gap-2"><button type="button" onClick={async () => { await act(() => patch(`/api/people/${x.id}/status`, { status: inactive ? "ACTIVE" : "INACTIVE" }), inactive ? "Reactivated" : "Deactivated"); setConfirm(false); }} className="btn-solid">{inactive ? "Yes, reactivate" : "Yes, deactivate"}</button><button type="button" onClick={() => setConfirm(false)} className="btn-quiet">Cancel</button></div>
                ) : <button type="button" onClick={() => setConfirm(true)} className="btn-quiet !px-0 hover:!bg-transparent" style={!inactive ? { color: HL.rose } : undefined}>{inactive ? "Reactivate this person" : "Deactivate this person"}</button>}
              </section>
            )}
          </div>
        </div>
      </div>
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </>
  );
}