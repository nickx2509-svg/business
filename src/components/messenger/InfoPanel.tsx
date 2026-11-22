"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, BellOff, LogOut, Pin, PinOff, Plus, Trash2, UserMinus, X } from "lucide-react";
import { Avatar, RoleBadge } from "../team/teamUi";
import { ConvAvatar } from "./messengerUi";
import { toFailure } from "../../lib/api/api-client";
import { chatApi, type Detail, type Person } from "../../hook/messenger/useMessenger";

type Props = {
  slug: string; detail: Detail; meId: string; people: Person[]; onClose: () => void; notify: (m: string) => void;
  onPrefs: (b: { muted?: boolean; pinned?: boolean }) => void; onChanged: () => void; onGone: () => void;
};
const row = "flex h-11 w-full items-center gap-3 rounded-lg px-3 text-[15px] transition-colors duration-100 hover:bg-hover";

export default function InfoPanel({ slug, detail: d, meId, people, onClose, notify, onPrefs, onChanged, onGone }: Props) {
  const [topic, setTopic] = useState(d.topic);
  const [adding, setAdding] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const other = d.members.find((m) => m.id !== meId);
  const free = people.filter((p) => p.id !== meId && !d.members.some((m) => m.id === p.id));
  const run = async (fn: () => Promise<unknown>, okMsg?: string, gone = false) => {
    try { await fn(); if (okMsg) notify(okMsg); gone ? onGone() : onChanged(); } catch (e) { notify(toFailure(e).message); }
  };

  return (
    <aside aria-label="Details" className="fixed inset-y-0 right-0 z-[60] flex w-[340px] max-w-full flex-col border-l border-line bg-app xl:static xl:z-auto xl:shrink-0">
      <div className="flex h-16 shrink-0 items-center border-b border-line px-5">
        <h3 className="flex-1 text-[17px] font-semibold text-fg">Details</h3>
        <button type="button" onClick={onClose} aria-label="Close details" className="flex h-10 w-10 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><X size={19} strokeWidth={1.6} /></button>
      </div>

      <div className="min-h-0 flex-1 space-y-7 overflow-y-auto px-5 py-6">
        <div className="flex flex-col items-center text-center">
          <ConvAvatar c={{ kind: d.kind, title: d.title, online: !!other?.online }} size={72} />
          <p className="mt-3 text-[20px] font-semibold text-fg">{d.title}</p>
          {d.kind === "DM" && other && <p className="text-[15px] text-fg-muted">{other.jobTitle || "No position"}</p>}
        </div>

        {d.kind === "DM" && other && (
          <div className="space-y-2">
            <Link href={`/${slug}/tasks?new=1`} className="flex h-11 items-center justify-center rounded-lg bg-fg text-[15px] font-medium text-app hover:opacity-90">Assign a task</Link>
            <Link href={`/${slug}/people?person=${other.id}`} className="flex h-11 items-center justify-center rounded-lg border border-line-strong text-[15px] text-fg hover:bg-hover">View profile</Link>
          </div>
        )}

        {d.kind === "GROUP" && (
          <section>
            <h4 className="mb-2 text-[14px] text-fg-muted">Topic</h4>
            {d.canManage ? (
              <textarea value={topic} onChange={(e) => setTopic(e.target.value)} onBlur={() => topic.trim() !== d.topic && run(() => chatApi.update(d.id, { topic: topic.trim() }))} rows={2} maxLength={120} placeholder="What is this group for?" aria-label="Group topic"
                className="w-full resize-none rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-[15px] text-fg outline-none placeholder:text-fg-disabled focus:border-fg-muted" />
            ) : <p className="text-[15px] text-fg-secondary">{d.topic || "No topic."}</p>}
          </section>
        )}

        {d.kind === "BROADCAST" && <p className="text-[15px] leading-6 text-fg-secondary">A broadcast reaches everyone in this audience. Posts that ask for acknowledgment show who has confirmed.</p>}

        {d.kind !== "DM" && (
          <section>
            <div className="mb-2 flex items-center justify-between">
              <h4 className="text-[14px] text-fg-muted">{d.kind === "BROADCAST" ? "Recipients" : "Members"} · {d.members.length}</h4>
              {d.kind === "GROUP" && <button type="button" onClick={() => setAdding((v) => !v)} className="flex h-9 items-center gap-1.5 rounded-lg px-3 text-[14.5px] text-fg-secondary hover:bg-hover hover:text-fg"><Plus size={15} strokeWidth={2} /> {adding ? "Done" : "Add"}</button>}
            </div>
            {adding && (
              <div className="mb-3 max-h-52 overflow-y-auto rounded-xl border border-line p-1.5">
                {free.length === 0 ? <p className="px-3 py-4 text-center text-[14.5px] text-fg-muted">Everyone is already here.</p> : free.map((p) => (
                  <div key={p.id} className="flex items-center gap-3 rounded-lg px-2.5 py-2"><Avatar name={p.name} size={30} /><span className="min-w-0 flex-1 truncate text-[15px] text-fg">{p.name}</span><button type="button" onClick={() => run(() => chatApi.addMembers(d.id, [p.id]), "Added")} className="h-9 rounded-lg border border-line-strong px-3 text-[14px] text-fg hover:bg-hover">Add</button></div>
                ))}
              </div>
            )}
            <ul className="max-h-[360px] overflow-y-auto">
              {d.members.map((m) => (
                <li key={m.id} className="flex items-center gap-3 py-2">
                  <Avatar name={m.name} size={36} online={m.online} />
                  <span className="min-w-0 flex-1"><span className="block truncate text-[15.5px] text-fg">{m.id === meId ? `${m.name} (you)` : m.name}{m.isCreator && d.kind === "GROUP" && <span className="ml-2 text-[13px] text-olive">Creator</span>}</span><span className="block truncate text-[13.5px] text-fg-muted">{m.jobTitle || "No position"}</span></span>
                  <span className="hidden sm:block"><RoleBadge role={m.role as "ADMIN" | "MANAGER" | "EMPLOYEE"} /></span>
                  {d.canManage && !m.isCreator && <button type="button" onClick={() => run(() => chatApi.removeMember(d.id, m.id), "Removed")} aria-label={`Remove ${m.name}`} title="Remove" className="flex h-9 w-9 items-center justify-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg"><UserMinus size={16} strokeWidth={1.6} /></button>}
                </li>
              ))}
            </ul>
          </section>
        )}

        <section className="border-t border-line pt-4">
          <button type="button" onClick={() => onPrefs({ muted: !d.muted })} className={`${row} text-fg-secondary`}>{d.muted ? <Bell size={18} strokeWidth={1.6} /> : <BellOff size={18} strokeWidth={1.6} />} {d.muted ? "Unmute notifications" : "Mute notifications"}</button>
          <button type="button" onClick={() => onPrefs({ pinned: !d.pinned })} className={`${row} text-fg-secondary`}>{d.pinned ? <PinOff size={18} strokeWidth={1.6} /> : <Pin size={18} strokeWidth={1.6} />} {d.pinned ? "Unpin from top" : "Pin to top"}</button>
        </section>

        {d.canLeave && (
          <section className="space-y-1 border-t border-line pt-4">
            {confirm ? (
              <div className="space-y-3"><p className="text-[15px] text-fg-secondary">Delete this group for everyone?</p><div className="flex gap-2"><button type="button" onClick={() => setConfirm(false)} className="h-10 flex-1 rounded-lg text-[15px] text-fg-secondary hover:bg-hover">Cancel</button><button type="button" onClick={() => run(() => chatApi.remove(d.id), "Group deleted", true)} className="h-10 flex-1 rounded-lg bg-danger text-[15px] font-medium text-app">Delete</button></div></div>
            ) : (
              <>
                <button type="button" onClick={() => run(() => chatApi.leave(d.id), "You left the group", true)} className={`${row} text-fg-secondary`}><LogOut size={18} strokeWidth={1.6} /> Leave group</button>
                {d.canManage && <button type="button" onClick={() => setConfirm(true)} className={`${row} text-danger hover:!bg-danger-soft`}><Trash2 size={18} strokeWidth={1.6} /> Delete group</button>}
              </>
            )}
          </section>
        )}
      </div>
    </aside>
  );
}