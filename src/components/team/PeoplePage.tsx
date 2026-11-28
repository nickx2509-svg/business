"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Copy, Download, Plus, Search, X } from "lucide-react";
import SlidingTabs from "../ui/SlidingTabs";
import Dropdown from "../ui/Dropdown";
import InviteModal from "./InviteModal";
import { HL } from "../tasks/taskMarks";
import { ROLE_LABEL, type Person, type Role } from "./teamData";
import { useInvites } from "../../hook/useInvites";
import { toFailure } from "../../lib/api/api-client";
import { usePeople } from "../../hook/usePeople";
import { usePresence } from "../../hook/presence/usePresence";

const MUTED = "text-[#7F7A69]";
const csv = (v: string) => `"${v.replace(/"/g, '""')}"`;
const COLS = "md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_150px_150px]";

function Dot({ online }: { online: boolean }) {
  return <i className="h-2 w-2 shrink-0 rounded-full" style={{ background: online ? HL.blue : "#4A4A48" }} />;
}

export default function PeoplePage({ slug, role }: { slug: string; role: string | null | undefined }) {
  const router = useRouter();
  const params = useSearchParams();
  const myRole: Role = role === "ADMIN" || role === "MANAGER" ? role : "EMPLOYEE";
  const isAdmin = myRole === "ADMIN";
  const canManage = myRole !== "EMPLOYEE";
  const pp = usePeople();
  const pres = usePresence();
  const inv = useInvites(canManage);

  const [view, setView] = useState<"directory" | "departments" | "invites">("directory");
  const [text, setText] = useState("");
  const [roleF, setRoleF] = useState("");
  const [deptF, setDeptF] = useState("");
  const [inviting, setInviting] = useState(canManage && params.get("invite") === "1");
  const [toast, setToast] = useState<string | null>(null);

  /* old links (?person=) open the new detail page */
  useEffect(() => { const p = params.get("person"); if (p) router.replace(`/${slug}/people/${p}`); }, [params, router, slug]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const { people, departments, teams, inactiveIds } = pp;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name ?? "No department";

  const rows = useMemo(() => {
    const n = text.trim().toLowerCase();
    return people
      .filter((p) => (!roleF || p.role === roleF) && (!deptF || (deptF === "none" ? !p.departmentId : p.departmentId === deptF)) &&
        (!n || `${p.name} ${p.email} ${p.title}`.toLowerCase().includes(n)))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [people, text, roleF, deptF]);

  const active = people.length - inactiveIds.size;
  const online = people.filter((p) => pres.isOnline(p.id) || p.online).length;
  const seatMax = inv.data?.seats.max ?? pp.seats?.max ?? 0;
  const seatsUsed = inv.data?.seats.used ?? pp.seats?.used ?? active;

  const exportCsv = () => {
    const body = rows.map((p) => [p.name, p.email, p.title, ROLE_LABEL[p.role], deptName(p.departmentId)].map(csv).join(","));
    const blob = new Blob([[["Name", "Email", "Position", "Role", "Department"].map(csv).join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "people.csv"; a.click(); URL.revokeObjectURL(url);
  };

  if (pp.loading) return <div className="page-width px-5 pt-2 md:px-8" aria-busy="true"><div className="mb-10 h-12 w-40 animate-pulse rounded bg-active" />{Array.from({ length: 8 }).map((_, i) => <div key={i} className="mb-4 h-10 animate-pulse rounded bg-active/60" />)}</div>;
  if (pp.error) return <div className="page-width px-5 pt-6 md:px-8"><div className="py-16 text-center"><p className="text-[16px] text-fg">Could not load people</p><p className={`mt-1 text-[14px] ${MUTED}`}>{pp.error}</p><button type="button" onClick={pp.reload} className="btn-solid mt-5">Try again</button></div></div>;

  const row = (p: Person) => {
    const off = inactiveIds.has(p.id);
    const isOnline = pres.isOnline(p.id) || p.online;
    return (
      <li key={p.id}>
        <Link href={`/${slug}/people/${p.id}`} className={`group relative grid grid-cols-1 items-center gap-x-6 gap-y-1 py-4 ${COLS} ${off ? "opacity-60" : ""}`}>
          <span aria-hidden="true" className="absolute -inset-x-4 inset-y-0 -z-10 rounded-xl transition-colors group-hover:bg-hover" />
          <span className="min-w-0"><span className="block truncate text-[16px] font-medium text-fg">{p.name}{p.id === pp.meId && <span className={`ml-2 text-[13px] font-normal ${MUTED}`}>you</span>}</span><span className={`block truncate text-[13.5px] ${MUTED}`}>{p.email}</span></span>
          <span className={`truncate text-[14.5px] ${p.title ? "text-fg" : MUTED}`}>{p.title || "No position"}</span>
          <span className={`truncate text-[14px] ${MUTED}`}>{deptName(p.departmentId)}</span>
          <span className="flex items-center gap-2.5 text-[14px]">
            {off ? <span style={{ color: HL.amber }}>Inactive</span> : <><Dot online={isOnline} /><span className={p.role === "ADMIN" ? "font-medium text-fg" : "text-fg"}>{ROLE_LABEL[p.role]}</span></>}
          </span>
        </Link>
      </li>
    );
  };

  /* Letter index: every new first letter gets a large quiet marker in the left gutter */
  const directory = () => {
    let last = "";
    return (
      <ul>
        {rows.map((p) => {
          const L = (Array.from(p.name.trim())[0] ?? "#").toUpperCase();
          const show = L !== last; last = L;
          return (
            <div key={p.id} className="grid grid-cols-[44px_1fr] md:grid-cols-[72px_1fr]">
              <span aria-hidden="true" className="select-none pt-3.5 text-[24px] font-semibold text-[#5A5D61]">{show ? L : ""}</span>
              <div className="border-b border-line">{row(p)}</div>
            </div>
          );
        })}
      </ul>
    );
  };

  const byDept = () => {
    const groups = [...departments.map((d) => ({ id: d.id, name: d.name })), { id: "", name: "No department" }]
      .map((g) => ({ ...g, items: rows.filter((p) => (p.departmentId || "") === g.id) })).filter((g) => g.items.length);
    return <div className="space-y-12">{groups.map((g) => (
      <section key={g.id || "none"}><h2 className={`mb-1 text-[12.5px] font-medium uppercase tracking-[0.08em] ${MUTED}`}>{g.name} <span className="ml-1.5 normal-case tracking-normal">{g.items.length}</span></h2><ul className="divide-y divide-line">{g.items.map(row)}</ul></section>
    ))}</div>;
  };

  const invites = () => {
    const list = inv.invites.filter((i) => !text.trim() || i.email.toLowerCase().includes(text.trim().toLowerCase()));
    if (inv.loading) return <div className="h-24 animate-pulse rounded bg-active/60" />;
    if (!list.length) return <div className="py-20 text-center"><p className="text-[16px] text-fg">No pending invites</p><p className={`mt-1 text-[14px] ${MUTED}`}>People you invite appear here until they join.</p></div>;
    return (
      <ul className="divide-y divide-line">{list.map((i) => (
        <li key={i.id} className="flex flex-wrap items-center gap-4 py-4">
          <span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] font-medium text-fg">{i.email}</span>
            <span className={`block truncate text-[13.5px] ${MUTED}`} suppressHydrationWarning>{ROLE_LABEL[i.role]}{i.teamName ? ` · ${i.teamName}` : ""} · invited by {i.invitedByName} · {i.status === "EXPIRED" ? <span style={{ color: HL.amber }}>Expired</span> : `expires ${new Date(i.expiresAt).toLocaleDateString()}`}</span></span>
          <button type="button" onClick={async () => { try { const l = await inv.resend(i.id); await navigator.clipboard.writeText(l); setToast("New invite link copied"); } catch (e) { setToast(toFailure(e).message); } }} className="btn-quiet"><Copy size={16} /> New link</button>
          <button type="button" onClick={async () => { try { await inv.revoke(i.id); setToast("Invite revoked"); } catch (e) { setToast(toFailure(e).message); } }} className="btn-quiet"><X size={16} /> Revoke</button>
        </li>))}</ul>
    );
  };

  return (
    <div className="page-width page-pad px-5 pb-24 pt-3 md:px-8">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold tracking-tight text-fg">People</h1>
          <p className={`mt-1.5 text-[14.5px] ${MUTED}`}>{active} {active === 1 ? "person" : "people"} · {online} active now{canManage && seatMax > 0 && <> · <span style={seatsUsed >= seatMax - 1 ? { color: HL.amber } : undefined}>{seatsUsed} of {seatMax} seats</span></>}</p>
        </div>
        {canManage && <button type="button" onClick={() => setInviting(true)} disabled={!inv.data} className="btn-solid btn-rect"><Plus size={18} /> Invite people</button>}
      </div>

      <div className="mb-8 flex flex-wrap items-center gap-3">
        <SlidingTabs label="People views" value={view} onChange={setView}
          items={[{ id: "directory", label: "Directory" }, { id: "departments", label: "By department" }, ...(canManage ? [{ id: "invites" as const, label: "Invites", count: inv.invites.length }] : [])]} />
        <div className="relative w-full sm:ml-2 sm:w-72">
          <Search size={17} className={`pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 ${MUTED}`} />
          <input value={text} onChange={(e) => setText(e.target.value)} placeholder={view === "invites" ? "Search invites" : "Search name, email or position"} aria-label="Search people" className="h-10 w-full rounded-lg bg-[var(--tab-bg)] pl-10 pr-3 text-[14px] text-fg outline-none" />
        </div>
        {view !== "invites" && <>
          <Dropdown label="Role" value={roleF} onChange={setRoleF} options={[{ v: "", l: "Any role" }, { v: "ADMIN", l: "Admins" }, { v: "MANAGER", l: "Managers" }, { v: "EMPLOYEE", l: "Employees" }]} />
          {departments.length > 0 && <Dropdown label="Department" value={deptF} onChange={setDeptF} options={[{ v: "", l: "All departments" }, ...departments.map((d) => ({ v: d.id, l: d.name })), { v: "none", l: "No department" }]} />}
          {canManage && <button type="button" onClick={exportCsv} className="btn-quiet sm:ml-auto"><Download size={16} /> Export</button>}
        </>}
      </div>

      {view === "invites" ? invites() : rows.length === 0 ? <div className="py-24 text-center"><p className="text-[16px] text-fg">No people match</p><p className={`mt-1 text-[14px] ${MUTED}`}>Try a different search or filter.</p></div> : view === "directory" ? directory() : byDept()}

      {inviting && inv.data && <InviteModal data={inv.data} send={inv.sendInvites} onClose={() => setInviting(false)} onDone={(r) => { setView("invites"); if (r.created.length) setToast(`${r.created.length} invite${r.created.length === 1 ? "" : "s"} created`); }} />}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
      <span className="hidden">{teams.length}{isAdmin}</span>
    </div>
  );
}