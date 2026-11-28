"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Check, MoreHorizontal, Pin, Plus, Trash2, X } from "lucide-react";
import HeaderActions from "../Layout/HeaderActions";
import SlidingTabs from "../ui/SlidingTabs";
import Dropdown from "../ui/Dropdown";
import ProjectForm from "./projectForm";
import { Modal, Avatar } from "../team/teamUi";
import { Mark, PriorityMark, HL } from "../tasks/taskMarks";
import { Bar, HEALTH, HealthMark, fmtDate, shortDate, toInput } from "./projectUi";
import { fmtSize } from "../tasks/taskUi";
import { useDropdown } from "../Layout/useDropdown";
import { MENU_DANGER, MENU_DIVIDER, MENU_ITEM, MENU_PANEL } from "../Layout/menuStyles";
import { projectApi, useProject, type ListData } from "../../hook/projects/useProjects";
import type { Priority, Status } from "../../hook/useTask";
import { toFailure } from "../../lib/api/api-client";

const field = "h-10 rounded-lg bg-[var(--tab-bg)] px-3 text-[14px] text-fg outline-none focus:ring-2 focus:ring-[#257DE0]";

export default function ProjectDetailPage({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const p = useProject(id);
  const d = p.detail;
  const menu = useDropdown();
  const pick = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"tasks" | "material" | "people">("tasks");
  const [editing, setEditing] = useState<ListData["options"] | null>(null);
  const [confirm, setConfirm] = useState<null | "archive" | "delete">(null);
  const [toast, setToast] = useState<string | null>(null);
  const [ms, setMs] = useState({ name: "", due: "" });
  const [addPerson, setAddPerson] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusErr, setStatusErr] = useState<{ status: string; msg: string } | null>(null);

  const STATUS_OPTS = [
    { v: "PLANNING", l: "Planning" },
    { v: "ACTIVE", l: "Active" },
    { v: "ON_HOLD", l: "On hold" },
    { v: "COMPLETED", l: "Completed" }
  ];

  const setStatus = async (status: string, force = false) => {
    if (!d) return;
    try {
      await projectApi.setStatus(d.project.id, status, { force });
      setStatusErr(null);
      setToast("Status updated");
      p.refresh();
    } catch (e) {
      const f = toFailure(e);
      if (f.code === "OPEN_TASKS") {
        setStatusErr({ status, msg: f.message });
      } else {
        setToast(f.message);
      }
    }
  };

  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 3000); return () => clearTimeout(t); }, [toast]);

  const act = async (fn: () => Promise<unknown>, ok?: string) => {
    try { await fn(); if (ok) setToast(ok); p.refresh(); return true; } catch (e) { setToast(toFailure(e).message); return false; }
  };

  const Header = (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-app px-4 md:px-6">
      <button type="button" onClick={() => router.push(`/${slug}/projects`)} aria-label="Back to projects" className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7F7A69] transition-colors hover:bg-[#303030] hover:text-fg"><ArrowLeft size={19} /></button>
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-[14.5px]">
        <Link href={`/${slug}/projects`} className="text-[#7F7A69] hover:text-fg">Projects</Link>
        <span className="text-[#5A5D61]">/</span>
        <span className="truncate font-medium text-fg">{d ? d.project.name : "…"}</span>
      </nav>
      <span className="flex-1" />
      <HeaderActions detail />
    </div>
  );

  if (p.loading && !d) return <>{Header}<div className="page-width px-5 pt-10 md:px-8" aria-busy="true"><div className="h-10 w-96 animate-pulse rounded bg-active" /><div className="mt-6 h-40 animate-pulse rounded-xl bg-active" /></div></>;
  if (p.error || !d) return <>{Header}<div className="page-width px-5 pt-16 text-center md:px-8"><p className="text-[17px] text-fg">{p.error ?? "Project not found."}</p><Link href={`/${slug}/projects`} className="btn-solid mt-6 inline-flex">Back to projects</Link></div></>;

  const k = d.project, n = d.numbers, c = HEALTH[n.health].c, can = d.can;
  const hasMenu = can.manage || can.archive;

  const openEdit = async () => {
    menu.setOpen(false);
    try { setEditing((await projectApi.list()).options); } catch (e) { setToast(toFailure(e).message); }
  };
  const upload = async (files: FileList) => {
    setBusy(true);
    for (const f of Array.from(files)) {
      if (f.size > 10 * 1024 * 1024) { setToast(`“${f.name}” is larger than 10 MB.`); continue; }
      try { await projectApi.upload(k.id, f); } catch (e) { setToast(toFailure(e).message); }
    }
    setBusy(false); p.refresh();
  };

  return (
    <>
      {Header}
      <div className="page-width page-pad px-5 pb-24 pt-10 md:px-8">
        <div className="flex items-start gap-4">
          <div className="min-w-0 flex-1">
            <h1 className="text-[30px] font-semibold leading-tight tracking-tight text-fg">{k.name}</h1>
            {k.description && <p className="font-detail mt-3 max-w-3xl text-[17px] leading-8 text-[#C9C6BC]">{k.description}</p>}
            
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="text-[13.5px] text-[#7F7A69]">Status</span>
              {can.manage ? (
                <Dropdown label="Project status" value={k.status} onChange={(v) => setStatus(v)} options={STATUS_OPTS} />
              ) : (
                <span className="text-[15px] text-fg">{STATUS_OPTS.find((s) => s.v === k.status)?.l}</span>
              )}
            </div>
            {statusErr && (
              <div role="alert" className="mt-3 flex flex-wrap items-center gap-3 text-[14px]">
                <span style={{ color: "#C98D51" }}>{statusErr.msg}</span>
                <button type="button" onClick={() => setStatus(statusErr.status, true)} className="btn-quiet">Complete anyway</button>
                <button type="button" onClick={() => setStatusErr(null)} className="btn-quiet">Cancel</button>
              </div>
            )}
          </div>
          <div className="flex items-center gap-1.5">
            <button type="button" onClick={() => act(async () => { await projectApi.pin(k.id, !k.pinned); }, k.pinned ? "Unpinned" : "Pinned to the sidebar")} aria-pressed={k.pinned} aria-label={k.pinned ? "Unpin project" : "Pin project"} title={k.pinned ? "Unpin" : "Pin to sidebar"}
              className="flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-[#303030]"><Pin size={19} fill={k.pinned ? HL.blue : "none"} style={{ color: k.pinned ? HL.blue : "#7F7A69" }} /></button>
            {hasMenu && (
              <div ref={menu.ref} className="relative">
                <button type="button" onClick={() => menu.setOpen((v) => !v)} aria-haspopup="menu" aria-expanded={menu.open} aria-label="Project options" className={`flex h-10 w-10 items-center justify-center rounded-lg text-fg transition-colors hover:bg-[#303030] ${menu.open ? "bg-[#303030]" : ""}`}><MoreHorizontal size={20} /></button>
                {menu.open && (
                  <div role="menu" className={`absolute right-0 top-full z-40 mt-2 w-56 ${MENU_PANEL}`}>
                    {can.manage && <button type="button" role="menuitem" onClick={openEdit} className={MENU_ITEM}>Edit details</button>}
                    {can.archive && <button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setConfirm("archive"); }} className={MENU_ITEM}>Archive</button>}
                    {can.archive && <><div className={MENU_DIVIDER} /><button type="button" role="menuitem" onClick={() => { menu.setOpen(false); setConfirm("delete"); }} className={MENU_DANGER}>Delete</button></>}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mt-10 grid gap-12 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0">
            <section className="grid gap-x-12 gap-y-6 sm:grid-cols-2">
              <div><div className="flex items-baseline justify-between text-[13.5px]"><span className="text-[#7F7A69]">Work complete</span><span className="tabular text-[18px] font-semibold text-fg">{n.progress}%</span></div><div className="mt-2.5"><Bar value={n.progress} c={c} /></div></div>
              <div><div className="flex items-baseline justify-between text-[13.5px]"><span className="text-[#7F7A69]">Time elapsed</span><span className="tabular text-[18px] font-semibold text-fg">{n.schedule}%</span></div><div className="mt-2.5"><Bar value={n.schedule} c="#8A8D91" /></div></div>
            </section>
            <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-[14px] text-[#7F7A69]">
              <HealthMark h={n.health} />{n.reason && <span style={{ color: HL.rose }}>{n.reason}</span>}
              <span>{n.done} of {n.total} tasks done</span>{n.review > 0 && <span>{n.review} pending approval</span>}{n.overdue > 0 && <span style={{ color: HL.rose }}>{n.overdue} overdue</span>}
            </p>

            <div className="mb-2 mt-10 flex items-center justify-between border-b border-line pb-3">
              <SlidingTabs label="Project sections" value={tab} onChange={setTab} items={[{ id: "tasks", label: "Tasks", count: d.tasks.length }, { id: "material", label: "Material", count: d.files.length }, { id: "people", label: "People", count: d.members.length }]} />
              {tab === "tasks" && can.addTasks && <Link href={`/${slug}/tasks?new=1&project=${k.id}`} className="btn-solid"><Plus size={17} /> Add task</Link>}
              {tab === "material" && can.contribute && <><button type="button" disabled={busy} onClick={() => pick.current?.click()} className="btn-solid"><Plus size={17} /> {busy ? "Uploading…" : "Upload"}</button><input ref={pick} type="file" multiple className="hidden" onChange={(e) => { if (e.target.files) upload(e.target.files); e.target.value = ""; }} /></>}
            </div>

            {tab === "tasks" && (d.tasks.length === 0 ? <p className="py-16 text-center text-[14.5px] text-[#7F7A69]">No tasks in this project yet.</p> : (
              <ul>{d.tasks.map((t) => (
                <li key={t.id}><Link href={`/${slug}/tasks/${t.id}`} className="grid grid-cols-[minmax(0,1fr)_150px_90px_100px] items-center gap-x-5 border-b border-line px-2 py-3.5 transition-colors hover:bg-hover">
                  <span className="min-w-0"><span className="flex items-baseline gap-2.5"><span className="font-mono text-[12px] text-[#7F7A69]">{t.key}</span><span className="truncate text-[14.5px] font-medium text-fg">{t.title}</span></span><span className="mt-0.5 block text-[13px] text-[#7F7A69]">{t.assignee}</span></span>
                  <Mark status={t.status as Status} /><span className="text-[13.5px] text-[#7F7A69]">{t.dueAt ? shortDate(t.dueAt) : "—"}</span><PriorityMark p={t.priority as Priority} />
                </Link></li>))}</ul>
            ))}

            {tab === "material" && (d.files.length === 0 ? <p className="py-16 text-center text-[14.5px] text-[#7F7A69]">No material yet. Upload drawings, photos and documents for everyone on the project.</p> : (
              <ul>{d.files.map((f) => (
                <li key={f.id} className="flex items-center gap-4 border-b border-line px-2 py-3.5">
                  {f.mime.startsWith("image/") /* eslint-disable-next-line @next/next/no-img-element */ ? <img src={projectApi.fileUrl(k.id, f.id)} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--tab-bg)] text-[11px] font-semibold uppercase text-[#7F7A69]">{f.name.split(".").pop()?.slice(0, 4)}</span>}
                  <span className="min-w-0 flex-1"><a href={projectApi.fileUrl(k.id, f.id)} target="_blank" rel="noopener noreferrer" className="block truncate text-[14.5px] font-medium text-fg hover:underline">{f.name}</a><span className="text-[13px] text-[#7F7A69]">{fmtSize(f.size)} · {f.by} · {shortDate(f.at)}</span></span>
                  {f.canDelete && <button type="button" onClick={() => act(() => projectApi.removeFile(k.id, f.id), "File removed")} aria-label={`Remove ${f.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7F7A69] hover:bg-[#303030] hover:text-fg"><Trash2 size={17} /></button>}
                </li>))}</ul>
            ))}

            {tab === "people" && (
              <div>
                {can.manage && d.available.length > 0 && (
                  <div className="flex items-center gap-2 border-b border-line py-3">
                    <Dropdown label="Add a person" value={addPerson} onChange={setAddPerson} options={[{ v: "", l: "Add a person" }, ...d.available.map((a) => ({ v: a.id, l: a.name }))]} />
                    <button type="button" disabled={!addPerson} onClick={() => act(async () => { await projectApi.addMember(k.id, addPerson); setAddPerson(""); }, "Person added")} className="btn-solid">Add</button>
                  </div>
                )}
                <ul>{d.members.map((m) => (
                  <li key={m.id} className="flex items-center gap-3.5 border-b border-line px-2 py-3.5">
                    <Avatar name={m.name} size={32} />
                    <span className="min-w-0 flex-1"><span className="block truncate text-[14.5px] font-medium text-fg">{m.name}{m.id === d.meId && " (you)"}</span><span className="text-[13px] text-[#7F7A69]">{m.jobTitle || "No position"}</span></span>
                    <span className="text-[13px] text-[#7F7A69]">{m.isOwner ? "Owner" : m.role.charAt(0) + m.role.slice(1).toLowerCase()}</span>
                    {can.manage && !m.isOwner && <button type="button" onClick={() => act(() => projectApi.removeMember(k.id, m.id), "Removed")} aria-label={`Remove ${m.name}`} className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7F7A69] hover:bg-[#303030] hover:text-fg"><X size={17} /></button>}
                  </li>))}</ul>
              </div>
            )}
          </div>

          <aside className="h-fit rounded-2xl border border-line">
            <section className="px-6 py-5">
              <h2 className="mb-3 text-[15px] font-semibold text-fg">Milestones</h2>
              {d.milestones.length === 0 ? <p className="text-[14px] text-[#7F7A69]">No milestones yet.</p> : (
                <ul className="space-y-1">{d.milestones.map((m) => (
                  <li key={m.id} className="group flex items-center gap-3 py-1.5">
                    <button type="button" disabled={!can.manage} onClick={() => act(() => projectApi.setMilestone(k.id, m.id, { done: !m.done }))} role="checkbox" aria-checked={m.done} aria-label={m.name}
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${m.done ? "border-transparent" : "border-line-strong"}`} style={m.done ? { background: HL.blue } : undefined}>{m.done && <Check size={12} strokeWidth={3} className="text-[#1F1F1F]" />}</button>
                    <span className="min-w-0 flex-1"><span className={`block truncate text-[14.5px] ${m.done ? "text-[#7F7A69] line-through" : "text-fg"}`}>{m.name}</span>{m.dueAt && <span className="text-[12.5px] text-[#7F7A69]">{shortDate(m.dueAt)}</span>}</span>
                    {can.manage && <button type="button" onClick={() => act(() => projectApi.removeMilestone(k.id, m.id))} aria-label={`Remove ${m.name}`} className="text-[#7F7A69] opacity-0 hover:text-fg group-hover:opacity-100"><X size={15} /></button>}
                  </li>))}</ul>
              )}
              {can.manage && (
                <form className="mt-3 flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (ms.name.trim().length < 2) return; if (await act(() => projectApi.addMilestone(k.id, { name: ms.name, dueAt: ms.due || undefined }))) setMs({ name: "", due: "" }); }}>
                  <input value={ms.name} onChange={(e) => setMs({ ...ms, name: e.target.value })} placeholder="New milestone" aria-label="New milestone" maxLength={80} className={`${field} min-w-0 flex-1`} />
                  <input type="date" value={ms.due} onChange={(e) => setMs({ ...ms, due: e.target.value })} aria-label="Milestone date" className={`${field} w-[128px]`} />
                  <button type="submit" disabled={ms.name.trim().length < 2} aria-label="Add milestone" className="btn-solid !px-3"><Plus size={17} /></button>
                </form>
              )}
            </section>
            
            {k.statusLog && k.statusLog.length > 0 && (
              <section className="border-t border-line px-6 py-5">
                <h2 className="mb-3 text-[15px] font-semibold text-fg">Status log</h2>
                <ul className="space-y-2.5 text-[13.5px]">
                  {k.statusLog.map((l: { from: string; to: string; at: string; note?: string }, i: number) => (
                    <li key={i} className="text-fg">
                      {l.from.toLowerCase().replace("_", " ")} → {l.to.toLowerCase().replace("_", " ")}
                      <span className="block text-[12.5px] text-[#7F7A69]" suppressHydrationWarning>{shortDate(l.at)}{l.note && ` · ${l.note}`}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="border-t border-line px-6 py-5">
              <h2 className="mb-3 text-[15px] font-semibold text-fg">Details</h2>
              <dl className="space-y-3 text-[14px]">
                {[["Owner", k.ownerName], ["Start", fmtDate(k.startAt)], ["Due", fmtDate(k.dueAt)], ["Visibility", k.visibility === "PRIVATE" ? "Only people on it" : "Everyone in the company"], ["Teams", k.teams.length ? k.teams.map((t) => t.name).join(", ") : "None"]].map(([a, b]) => (
                  <div key={a} className="flex gap-4"><dt className="w-20 shrink-0 text-[#7F7A69]">{a}</dt><dd className="min-w-0 flex-1 text-fg">{b}</dd></div>))}
              </dl>
            </section>
          </aside>
        </div>
      </div>

      {editing && <ProjectForm mode="edit" id={k.id} teams={editing.teams} owners={editing.owners} pickOwner={can.pickOwner}
        initial={{ name: k.name, description: k.description, startAt: toInput(k.startAt), dueAt: toInput(k.dueAt), visibility: k.visibility, status: k.status, ownerId: "", teamIds: k.teams.map((t) => t.id) }}
        onClose={() => setEditing(null)} onDone={() => { setEditing(null); setToast("Saved"); p.refresh(); }} />}

      {confirm && (
        <Modal label={confirm === "delete" ? "Delete project" : "Archive project"} onClose={() => setConfirm(null)} size="sm">
          <div className="p-7">
            <h2 className="text-[20px] font-semibold text-fg">{confirm === "delete" ? "Delete this project?" : "Archive this project?"}</h2>
            <p className="mt-2 text-[15px] leading-6 text-[#7F7A69]">{confirm === "delete" ? "The project and its material are removed for good. Its tasks stay, without a project." : "It disappears from lists. Its tasks and history are kept."}</p>
            <div className="mt-6 flex justify-end gap-2">
              <button type="button" onClick={() => setConfirm(null)} className="btn-quiet">Cancel</button>
              <button type="button" onClick={async () => { const ok = await (confirm === "delete" ? projectApi.remove(k.id) : projectApi.archive(k.id)).then(() => true, (e) => { setToast(toFailure(e).message); return false; }); if (ok) router.push(`/${slug}/projects`); }} className="btn-solid">{confirm === "delete" ? "Delete" : "Archive"}</button>
            </div>
          </div>
        </Modal>
      )}
      {toast && <div role="status" className="fixed bottom-6 left-1/2 z-[90] max-w-[90vw] -translate-x-1/2 rounded-xl bg-[#303030] px-5 py-3 text-[14.5px] font-medium text-[#EDEDED] shadow-pop">{toast}</div>}
    </>
  );
}