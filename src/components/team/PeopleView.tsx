"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowDown, ArrowUp, Copy, Download, List, Mail, Rows3, Search, UserPlus, X } from "lucide-react";
import FilterMenu from "../tasks/FilterMenu";
import PersonPanel from "./PersonPanel";
import InviteModal from "./InviteModal";
import { Avatar, RoleBadge } from "./teamUi";
import { ROLE_LABEL, type Person, type Role } from "./teamData";
;
import { useInvites } from "../../hook/useInvites";
import { toFailure } from "../../lib/api/api-client";
import { usePeople } from "../../hook/usePeople";
import { usePerson } from "../../hook/people/usePerson";

type Tab = "people" | "invites";
type RoleFilter = "ALL" | Role;
type Layout = "list" | "grouped";
type SortKey = "name" | "title" | "role" | "dept";

const RANK: Record<Role, number> = { ADMIN: 0, MANAGER: 1, EMPLOYEE: 2 };
const csvCell = (v: string) => `"${v.replace(/"/g, '""')}"`;

function SortHead({ label, k, sort, onSort, className = "" }: {
  label: string; k: SortKey; sort: { key: SortKey; dir: "asc" | "desc" }; onSort: (k: SortKey) => void; className?: string;
}) {
  const active = sort.key === k;
  return (
    <th scope="col" className={`px-3 py-2 text-left font-normal ${className}`}>
      <button type="button" onClick={() => onSort(k)} className={`flex items-center gap-1 text-[12px] transition-colors duration-100 hover:text-fg ${active ? "text-fg" : "text-fg-muted"}`}>
        {label}
        {active && (sort.dir === "asc" ? <ArrowUp size={12} /> : <ArrowDown size={12} />)}
      </button>
    </th>
  );
}

type Props = { slug: string; role: string | null | undefined }; // role is only a UI hint; the API enforces it

export default function PeopleView({ slug, role }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const myRole: Role = role === "ADMIN" || role === "MANAGER" ? role : "EMPLOYEE";
  const isAdmin = myRole === "ADMIN";
  const canManage = isAdmin || myRole === "MANAGER";
  console.log("PEOPLE PAGE ROLE DEBUG:", {
  receivedRole: role,
  myRole,
  isAdmin,
  canManage,
});
  const pp = usePeople();
  const inv = useInvites(canManage);

  const [tab, setTab] = useState<Tab>("people");
  const [layout, setLayout] = useState<Layout>("list");
  const [query, setQuery] = useState("");
  const [fDept, setFDept] = useState<string[]>([]);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("ALL");
  const [sort, setSort] = useState<{ key: SortKey; dir: "asc" | "desc" }>({ key: "role", dir: "asc" });
  const [openId, setOpenId] = useState<string | null>(params.get("person"));
  const [inviting, setInviting] = useState(canManage && params.get("invite") === "1");
  const [toast, setToast] = useState<string | null>(null);
  const detail = usePerson(openId);
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(id);
  }, [toast]);

  const notify = (m: string) => setToast(m);
  const act = async (fn: () => Promise<unknown>, okMsg: string) => {
    try {
      await fn();
      notify(okMsg);
    } catch (e) {
      notify(toFailure(e).message);
    }
  };

  const { people, teams, departments, inactiveIds } = pp;
  const deptName = (id: string) => departments.find((d) => d.id === id)?.name ?? "None";
  const teamsOf = (pid: string) => teams.filter((t) => t.memberIds.includes(pid));

  const seatMax = inv.data?.seats.max ?? pp.seats?.max ?? 0;
  const seatsUsed = inv.data?.seats.used ?? pp.seats?.used ?? people.length;
  const seatPct = seatMax ? Math.min(100, (seatsUsed / seatMax) * 100) : 0;
  const nearlyFull = seatMax > 0 && seatsUsed >= seatMax - 1;
  const online = people.filter((p) => p.online).length;
  const adminCount = people.filter((p) => p.role === "ADMIN" && !inactiveIds.has(p.id)).length;

  const q = query.trim().toLowerCase();
  const rows = useMemo(() => {
    const list = people.filter((p) => {
      if (fDept.length && !fDept.includes(p.departmentId)) return false;
      if (roleFilter !== "ALL" && p.role !== roleFilter) return false;
      if (!q) return true;
      return [p.name, p.email, p.title, ...teamsOf(p.id).map((t) => t.name)].join(" ").toLowerCase().includes(q);
    });
    const dir = sort.dir === "asc" ? 1 : -1;
    const val = (p: Person): string | number =>
      sort.key === "role" ? RANK[p.role] : sort.key === "title" ? p.title.toLowerCase() : sort.key === "dept" ? deptName(p.departmentId).toLowerCase() : p.name.toLowerCase();
    return [...list].sort((a, b) => {
      const x = val(a), y = val(b);
      return (x < y ? -1 : x > y ? 1 : a.name.localeCompare(b.name)) * dir;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [people, teams, departments, fDept, roleFilter, q, sort]);

  const onSort = (key: SortKey) => setSort((s) => (s.key === key ? { key, dir: s.dir === "asc" ? "desc" : "asc" } : { key, dir: "asc" }));
  const visibleInvites = inv.invites.filter((i) => !q || i.email.toLowerCase().includes(q));
const openPerson: Person | null = (() => {
  const base = people.find((p) => p.id === openId);
  if (!base) return null;
  const d = detail.person;
  if (!d || d.id !== base.id) return base;
  return {
    ...base,
    email: d.email ?? "",
    open: d.openTasks, overdue: d.overdueTasks, verified30: d.verified30,
    lastActive: d.online ? "Active now" : base.lastActive,
  };
})();
  const exportCsv = () => {
    const head = ["Name", "Email", "Position", "Role", "Department", "Teams"];
    const body = rows.map((p) => [p.name, p.email, p.title, ROLE_LABEL[p.role], deptName(p.departmentId), teamsOf(p.id).map((t) => t.name).join("; ")].map(csvCell).join(","));
    const blob = new Blob([[head.map(csvCell).join(","), ...body].join("\n")], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "people.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  const newLink = async (id: string) => {
    try {
      const link = await inv.resend(id);
      await navigator.clipboard.writeText(link);
      notify("New invite link copied");
    } catch (e) { notify(toFailure(e).message); }
  };

  const renderRow = (p: Person) => {
    const inactive = inactiveIds.has(p.id);
    return (
      <tr key={p.id} onClick={() => setOpenId(p.id)} className={`cursor-pointer border-t border-line transition-colors duration-100 hover:bg-hover ${inactive ? "opacity-60" : ""}`}>
        <td className="px-3 py-2.5">
          <span className="flex items-center gap-3">
            <Avatar name={p.name} size={32} online={p.online} />
            <span className="min-w-0">
              <span className="block truncate font-medium text-fg">
                {p.name}{p.id === pp.meId && <span className="ml-1.5 text-[12px] font-normal text-fg-muted">(you)</span>}
              </span>
              <span className="block truncate text-[12px] text-fg-muted">{p.email}</span>
            </span>
          </span>
        </td>
        <td className="px-3 py-2.5 text-fg-secondary"><span className="block truncate">{p.title || <span className="text-fg-disabled">Not set</span>}</span></td>
        <td className="px-3 py-2.5"><RoleBadge role={p.role} /></td>
        <td className="px-3 py-2.5 text-fg-secondary"><span className="block truncate">{deptName(p.departmentId)}</span></td>
        <td className="px-3 py-2.5 text-fg-secondary"><span className="block truncate">{teamsOf(p.id).map((t) => t.name).join(", ") || <span className="text-fg-disabled">None</span>}</span></td>
        <td className="px-3 py-2.5" onClick={(e) => e.stopPropagation()}>
          {inactive ? (
            isAdmin ? (
              <button type="button" onClick={() => act(() => pp.setActive(p.id, true), "Person reactivated")} className="h-7 rounded-lg border border-line-strong px-2.5 text-[12.5px] text-fg transition-colors duration-100 hover:bg-hover">Reactivate</button>
            ) : <span className="text-[12.5px] text-fg-muted">Inactive</span>
          ) : (
            <span className="flex items-center gap-2 text-[12.5px] text-fg-secondary">
              <span className={`h-1.5 w-1.5 rounded-full ${p.online ? "bg-success" : "bg-line-strong"}`} />
              {p.online ? "Online" : p.lastActive}
            </span>
          )}
        </td>
      </tr>
    );
  };

  const groups = departments.map((d) => ({ d, items: rows.filter((p) => p.departmentId === d.id) })).filter((g) => g.items.length > 0);
  const noDept = rows.filter((p) => !departments.some((d) => d.id === p.departmentId));
  const heading = (title: string, count: number) => (
    <tr key={`h-${title}`} className="border-t border-line bg-inset/60">
      <td colSpan={6} className="px-4 py-2 text-[12.5px] font-medium text-fg-secondary">{title} <span className="ml-1 font-normal text-fg-muted">{count}</span></td>
    </tr>
  );

  if (pp.loading) {
    return (
      <div className="page-width px-5 pt-2 md:px-6" aria-busy="true">
        <div className="mb-5 h-12 w-48 animate-pulse rounded bg-active" />
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="mb-2 h-12 animate-pulse rounded-lg bg-active" />)}
      </div>
    );
  }
  if (pp.error) {
    return (
      <div className="page-width px-5 pt-6 md:px-6">
        <div className="rounded-xl border border-dashed border-line px-4 py-14 text-center">
          <p className="text-[14px] text-fg">Could not load people</p>
          <p className="mt-1 text-[13px] text-fg-muted">{pp.error}</p>
          <button type="button" onClick={pp.reload} className="mt-4 h-8 rounded-lg bg-fg px-3 text-[13px] font-medium text-app hover:opacity-90">Try again</button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-width page-pad px-5 pb-16 pt-2 md:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-x-4 gap-y-3">
        <div>
          <h1 className="text-[22px] font-semibold tracking-tight text-fg">People</h1>
          <p className="mt-0.5 text-[13px] text-fg-muted">{people.length - inactiveIds.size} people · {online} online now</p>
        </div>
        {canManage && (
          <div className="flex flex-wrap items-center gap-3">
            {seatMax > 0 && (
              <div className="hidden items-center gap-2.5 sm:flex" title="Seats used on your plan">
                <span className="text-[12.5px] text-fg-muted">Seats <span className="tabular text-fg">{seatsUsed}</span> of {seatMax}</span>
                <span className="h-1 w-20 overflow-hidden rounded-full bg-active">
                  <span className={`block h-full rounded-full ${nearlyFull ? "bg-warning" : "bg-fg-secondary"}`} style={{ width: `${seatPct}%` }} />
                </span>
                {nearlyFull && isAdmin && <Link href={`/${slug}/settings?tab=billing`} className="text-[12.5px] text-fg-secondary underline underline-offset-2 hover:text-fg">Upgrade</Link>}
              </div>
            )}
            <button type="button" onClick={() => setInviting(true)} disabled={!inv.data} className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90 disabled:opacity-40">
              <UserPlus size={15} strokeWidth={1.9} /> Invite people
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <div role="tablist" aria-label="People views" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
          {([{ id: "people", label: "Directory", count: people.length }, ...(canManage ? [{ id: "invites", label: "Invites", count: inv.invites.length }] : [])] as { id: Tab; label: string; count: number }[]).map((t) => (
            <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)} className={`flex h-8 items-center gap-2 rounded-md px-3 text-[13.5px] transition-colors duration-100 ${tab === t.id ? "bg-active font-medium text-fg" : "text-fg-muted hover:text-fg"}`}>
              {t.label}<span className="tabular text-[12px] text-fg-muted">{t.count}</span>
            </button>
          ))}
        </div>

        <div className="relative w-full sm:ml-1 sm:w-64">
          <Search size={15} strokeWidth={1.6} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-fg-muted" />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={tab === "invites" ? "Search invites" : "Search name, position, team"} aria-label="Search" className="h-8 w-full rounded-lg border border-line bg-transparent pl-8 pr-3 text-[13px] text-fg outline-none transition-colors duration-100 placeholder:text-fg-disabled focus:border-line-strong" />
        </div>

        {tab === "people" && (
          <>
            {departments.length > 0 && <FilterMenu label="Department" selected={fDept} onChange={setFDept} options={departments.map((d) => ({ value: d.id, label: d.name }))} />}
            <div role="radiogroup" aria-label="Filter by role" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
              {(["ALL", "ADMIN", "MANAGER", "EMPLOYEE"] as RoleFilter[]).map((r) => (
                <button key={r} type="button" role="radio" aria-checked={roleFilter === r} onClick={() => setRoleFilter(r)} className={`h-7 rounded-md px-2.5 text-[12.5px] transition-colors duration-100 ${roleFilter === r ? "bg-active text-fg" : "text-fg-muted hover:text-fg"}`}>
                  {r === "ALL" ? "All" : `${ROLE_LABEL[r]}s`}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-2">
              <div role="radiogroup" aria-label="Layout" className="flex gap-0.5 rounded-lg bg-inset p-0.5">
                {([{ id: "list", label: "List", icon: List }, { id: "grouped", label: "By department", icon: Rows3 }] as const).map(({ id, label, icon: Icon }) => (
                  <button key={id} type="button" role="radio" aria-checked={layout === id} onClick={() => setLayout(id)} className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12.5px] transition-colors duration-100 ${layout === id ? "bg-active text-fg" : "text-fg-muted hover:text-fg"}`}>
                    <Icon size={13} strokeWidth={1.7} /> {label}
                  </button>
                ))}
              </div>
              <button type="button" onClick={exportCsv} className="flex h-8 items-center gap-1.5 rounded-lg border border-line px-2.5 text-[13px] text-fg-secondary transition-colors duration-100 hover:bg-hover hover:text-fg">
                <Download size={14} strokeWidth={1.6} /> Export
              </button>
            </div>
          </>
        )}
      </div>

      {tab === "people" && (
        <div className="mt-4 overflow-hidden rounded-xl border border-line bg-surface">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-[13.5px]">
              <thead>
                <tr className="bg-inset/50">
                  <SortHead label="Person" k="name" sort={sort} onSort={onSort} className="w-[28%]" />
                  <SortHead label="Position" k="title" sort={sort} onSort={onSort} className="w-[18%]" />
                  <SortHead label="Role" k="role" sort={sort} onSort={onSort} className="w-[10%]" />
                  <SortHead label="Department" k="dept" sort={sort} onSort={onSort} className="w-[14%]" />
                  <th scope="col" className="w-[18%] px-3 py-2 text-left text-[12px] font-normal text-fg-muted">Teams</th>
                  <th scope="col" className="w-[12%] px-3 py-2 text-left text-[12px] font-normal text-fg-muted">Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-16 text-center"><p className="text-[14px] text-fg">No people match</p><p className="mt-1 text-[13px] text-fg-muted">Try a different search or filter.</p></td></tr>
                ) : layout === "list" ? rows.map(renderRow) : (
                  <>
                    {groups.map(({ d, items }) => [heading(d.name, items.length), ...items.map(renderRow)])}
                    {noDept.length > 0 && [heading("No department", noDept.length), ...noDept.map(renderRow)]}
                  </>
                )}
              </tbody>
            </table>
          </div>
          <div className="border-t border-line px-4 py-2.5 text-[12.5px] text-fg-muted">{rows.length} of {people.length} people</div>
        </div>
      )}

      {tab === "invites" && canManage && (
        <div className="mt-4">
          {inv.loading ? (
            <div className="h-24 animate-pulse rounded-xl bg-active" />
          ) : visibleInvites.length === 0 ? (
            <div className="rounded-xl border border-dashed border-line px-4 py-16 text-center">
              <Mail size={22} strokeWidth={1.3} className="mx-auto text-fg-muted" />
              <p className="mt-3 text-[14px] text-fg">No pending invites</p>
              <p className="mt-1 text-[13px] text-fg-muted">People you invite appear here until they join.</p>
<button
  type="button"
  onClick={() => {
    if (!inv.data) {
      notify("Invite information is still loading. Please try again.");
      return;
    }

    setInviting(true);
  }}
  disabled={inv.loading || !inv.data}
  className="flex h-9 items-center gap-1.5 rounded-lg bg-fg px-3.5 text-[13.5px] font-medium text-app transition-opacity duration-100 hover:opacity-90 disabled:opacity-40"
>
  <UserPlus size={15} strokeWidth={1.9} />

  {inv.loading ? "Loading..." : "Invite people"}
</button>            </div>
          ) : (
            <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
              {visibleInvites.map((i) => (
                <li key={i.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-active text-fg-muted"><Mail size={15} strokeWidth={1.6} /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13.5px] font-medium text-fg">{i.email}</span>
                    <span className="block truncate text-[12px] text-fg-muted" suppressHydrationWarning>
                      {ROLE_LABEL[i.role]}{i.teamName ? ` · ${i.teamName}` : ""}{i.jobTitle ? ` · ${i.jobTitle}` : ""} · By {i.invitedByName} · {i.status === "EXPIRED" ? "Expired" : `Expires ${new Date(i.expiresAt).toLocaleDateString()}`}
                    </span>
                  </span>
                  <RoleBadge role={i.role} />
                  <span className="flex items-center gap-0.5">
                    <button type="button" onClick={() => newLink(i.id)} title="Create and copy a new link" aria-label={`New link for ${i.email}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-hover hover:text-fg"><Copy size={15} strokeWidth={1.6} /></button>
                    <button type="button" onClick={() => act(() => inv.revoke(i.id), "Invite revoked")} title="Revoke invite" aria-label={`Revoke invite for ${i.email}`} className="flex h-8 w-8 items-center justify-center rounded-lg text-fg-muted transition-colors duration-100 hover:bg-danger-soft hover:text-danger"><X size={15} strokeWidth={1.8} /></button>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {openPerson && (
        <PersonPanel
          slug={slug}
          person={openPerson}
          teams={teamsOf(openPerson.id)}
          dept={departments.find((d) => d.id === openPerson.departmentId)}
          isYou={openPerson.id === pp.meId}
          isAdmin={isAdmin}
          lastAdmin={openPerson.role === "ADMIN" && adminCount <= 1}
          onClose={() => setOpenId(null)}
          onOpenTeam={(id) => router.push(`/${slug}/team?team=${id}`)}
          onChangeRole={(r) => act(() => pp.changeRole(openPerson.id, r), `Role changed to ${ROLE_LABEL[r]}`)}
          onChangeTitle={(t) => act(() => pp.changeTitle(openPerson.id, t), "Position updated")}
          onDeactivate={() => { act(() => pp.setActive(openPerson.id, false), "Person deactivated"); setOpenId(null); }}
        />
      )}

 {inviting && (
  <>
    {inv.data ? (
      <InviteModal
        data={inv.data}
        send={inv.sendInvites}
        onClose={() => setInviting(false)}
        onDone={(r) => {
          setTab("invites");

          if (r.created.length) {
            notify(
              `${r.created.length} invite${
                r.created.length === 1 ? "" : "s"
              } created`
            );
          }
        }}
      />
    ) : (
      <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 p-4">
        <div className="w-full max-w-sm rounded-xl border border-line bg-surface p-5">
          <p className="text-sm font-medium text-fg">
            Invite information unavailable
          </p>

          <p className="mt-2 text-sm text-fg-muted">
            {inv.loading
              ? "Loading invitation information..."
              : "Could not load invitation information. Please try again."}
          </p>

          <button
            type="button"
            onClick={() => {
              setInviting(false);
            }}
            className="mt-4 rounded-lg bg-fg px-4 py-2 text-sm text-app"
          >
            Close
          </button>
        </div>
      </div>
    )}
  </>
)}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[80] -translate-x-1/2 rounded-lg bg-fg px-3.5 py-2 text-[13px] font-medium text-app">{toast}</div>}
    </div>
  );
}