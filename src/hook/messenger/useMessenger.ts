"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, del, get, patch, post, toFailure } from "../../lib/api/api-client";
import { useRealtime } from "./useRealtime";

export type Kind = "DM" | "GROUP" | "BROADCAST";
export type ConvRow = {
  id: string; kind: Kind; title: string; topic: string; otherUserId: string | null; online: boolean; memberCount: number;
  unread: number; muted: boolean; pinned: boolean; lastAt: string | null; lastText: string; lastSender: string;
};
export type Msg = {
  id: string; seq: number; convId: string; clientId: string | null; senderId: string; senderName: string; text: string; at: string;
  edited: boolean; deleted: boolean; replyTo: { id: string; senderName: string; text: string } | null;
  reactions: { emoji: string; userIds: string[] }[]; files: { id: string; name: string; size: number; mime: string }[];
  ack: { by: string[]; total: number } | null; pending?: boolean; failed?: boolean;
};
export type ThreadState = { msgs: Msg[]; hasMore: boolean; loading: boolean; loaded: boolean; lastRead: number };
export type Person = { id: string; name: string; jobTitle: string; role: string; online: boolean };
export type Audience = { key: string; label: string; group: string };
export type Detail = {
  id: string; kind: Kind; title: string; topic: string; createdBy: string; canPost: boolean; canManage: boolean; canLeave: boolean;
  members: { id: string; name: string; jobTitle: string; role: string; online: boolean; isCreator: boolean }[];
  muted: boolean; pinned: boolean; lastReadSeq: number;
};
export type Attached = { id: string; name: string; size: number; mime: string };

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const chatApi = {
  people: () => get<{ people: Person[]; audiences: Audience[] }>("/api/messenger/people"),
  openDm: (userId: string) => post<{ id: string }>("/api/messenger/dm", { userId }),
  createGroup: (b: { name: string; topic?: string; memberIds: string[] }) => post<{ id: string }>("/api/messenger/conversations", b),
  update: (id: string, b: { muted?: boolean; pinned?: boolean; name?: string; topic?: string }) => patch(`/api/messenger/conversations/${id}`, b),
  addMembers: (id: string, userIds: string[]) => post(`/api/messenger/conversations/${id}/members`, { userIds }),
  removeMember: (id: string, userId: string) => del(`/api/messenger/conversations/${id}/members/${userId}`),
  leave: (id: string) => post(`/api/messenger/conversations/${id}/leave`),
  remove: (id: string) => del(`/api/messenger/conversations/${id}`),
  broadcast: (b: { audienceKey: string; text: string; requireAck: boolean }) => post<{ convId: string }>("/api/messenger/broadcasts", b),
  upload: async (convId: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return (await api.post(`/api/messenger/conversations/${convId}/files`, form)).data.data as Attached;
  },
  fileUrl: (convId: string, fileId: string) => `/api/messenger/conversations/${convId}/files/${fileId}`,
};

const LATE = 9e15; // pending messages sort last
const sortMsgs = (l: Msg[]) => [...l].sort((a, b) => a.seq - b.seq);
function merge(list: Msg[], m: Msg) {
  const i = list.findIndex((x) => x.id === m.id || (!!m.clientId && x.clientId === m.clientId));
  if (i === -1) return sortMsgs([...list, m]);
  const next = [...list];
  next[i] = m;
  return sortMsgs(next);
}
export const previewOf = (m: Msg) => (m.deleted ? "" : m.text || (m.files.length ? `${m.files.length} attachment` : ""));

export function useConvDetail(id: string | null, tick: number) {
  const [detail, setDetail] = useState<Detail | null>(null);
  useEffect(() => {
    if (!id) { setDetail(null); return; }
    let stale = false;
    get<Detail>(`/api/messenger/conversations/${id}`).then((d) => !stale && setDetail(d)).catch(() => !stale && setDetail(null));
    return () => { stale = true; };
  }, [id, tick]);
  return detail;
}

export function useMessenger(meId: string, meName: string) {
  const [convs, setConvs] = useState<ConvRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, ThreadState>>({});
  const [detailTick, setDetailTick] = useState(0);
  const activeRef = useRef<string | null>(null);
  const threadsRef = useRef(threads);
  threadsRef.current = threads;
  const sentRead = useRef<Record<string, number>>({});
  const withTimeout = <T,>(p: Promise<T>, ms = 12000) =>
  Promise.race([p, new Promise<never>((_, rej) => setTimeout(() => rej(new Error("The server took too long to answer.")), ms))]);

 const loadList = useCallback(async () => {
  try {
    const r = await withTimeout(get<{ conversations: ConvRow[] }>("/api/messenger/conversations"));
    setConvs(r.conversations ?? []);
    setError(null);
  } catch (e) {
    setError(e instanceof Error && !("response" in e) ? e.message : toFailure(e).message);
  } finally {
    setLoading(false);
  }
}, []);
  useEffect(() => { loadList(); }, [loadList]);

  const markRead = useCallback((id: string, seq: number) => {
    if (seq <= (sentRead.current[id] ?? 0)) return;
    sentRead.current[id] = seq;
    post(`/api/messenger/conversations/${id}/read`, { seq }).catch(() => undefined);
    setConvs((l) => l.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
  }, []);

const loadThread = useCallback(async (id: string, before?: number) => {
  const blank: ThreadState = { msgs: [], hasMore: false, lastRead: 0, loaded: false, loading: false, error: null };
  setThreads((t) => ({ ...t, [id]: { ...(t[id] ?? blank), loading: true, error: null } }));
  try {
    const r = await withTimeout(get<{ messages: Msg[]; hasMore: boolean; lastReadSeq: number }>(`/api/messenger/conversations/${id}/messages${before ? `?before=${before}` : ""}`));
    setThreads((t) => {
      const cur = t[id];
      const keep = cur?.msgs.filter((m) => m.pending || m.failed) ?? [];
      const all = before ? [...r.messages, ...(cur?.msgs ?? [])] : [...r.messages, ...keep];
      const seen = new Set<string>();
      const msgs = sortMsgs(all.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true))));
      return { ...t, [id]: { msgs, hasMore: r.hasMore, loading: false, loaded: true, error: null, lastRead: cur?.loaded ? cur.lastRead : r.lastReadSeq } };
    });
    if (!before && activeRef.current === id && r.messages.length) markRead(id, r.messages[r.messages.length - 1].seq);
  } catch (e) {
    const msg = e instanceof Error && !("response" in e) ? e.message : toFailure(e).message;
    setThreads((t) => ({ ...t, [id]: { ...(t[id] ?? blank), loading: false, error: msg } }));
  }
}, [markRead]);

  const open = useCallback((id: string | null) => {
    activeRef.current = id;
    setActiveId(id);
    if (!id) return;
    if (threadsRef.current[id]?.loaded) {
      const last = threadsRef.current[id].msgs.filter((m) => !m.pending).slice(-1)[0];
      if (last) markRead(id, last.seq);
    } else loadThread(id);
  }, [loadThread, markRead]);

  /* ---- live events ---- */
  const visible = () => typeof document === "undefined" || document.visibilityState === "visible";
  const status = useRealtime(
    {
      "message:new": ((d: { convId: string; message: Msg }) => {
        const { convId, message } = d;
        setThreads((t) => (t[convId]?.loaded ? { ...t, [convId]: { ...t[convId], msgs: merge(t[convId].msgs, message) } } : t));
        setConvs((l) => {
          if (!l.some((c) => c.id === convId)) { loadList(); return l; }
          const seeing = activeRef.current === convId && visible();
          const mine = message.senderId === meId;
          return l.map((c) => c.id !== convId ? c : { ...c, lastAt: message.at, lastText: previewOf(message), lastSender: message.senderName, unread: mine || seeing ? 0 : c.unread + 1 });
        });
        if (activeRef.current === convId && visible() && message.senderId !== meId) markRead(convId, message.seq);
      }) as never,
      "message:update": ((d: { convId: string; message: Msg }) => {
        setThreads((t) => (t[d.convId]?.loaded ? { ...t, [d.convId]: { ...t[d.convId], msgs: merge(t[d.convId].msgs, d.message) } } : t));
        if (d.message.deleted) loadList();
      }) as never,
      "conversation:new": (() => loadList()) as never,
      "conversation:update": (() => { loadList(); setDetailTick((n) => n + 1); }) as never,
      "conversation:removed": ((d: { convId: string }) => {
        setConvs((l) => l.filter((c) => c.id !== d.convId));
        if (activeRef.current === d.convId) { activeRef.current = null; setActiveId(null); }
      }) as never,
      "conversation:read": ((d: { convId: string; seq: number }) => {
        sentRead.current[d.convId] = Math.max(sentRead.current[d.convId] ?? 0, d.seq);
        setConvs((l) => l.map((c) => (c.id === d.convId ? { ...c, unread: 0 } : c)));
      }) as never,
    },
    () => { loadList(); if (activeRef.current) loadThread(activeRef.current); }, // after a reconnect
  );

  useEffect(() => {
    const onVis = () => {
      const id = activeRef.current;
      const last = id ? threadsRef.current[id]?.msgs.filter((m) => !m.pending).slice(-1)[0] : null;
      if (id && last && document.visibilityState === "visible") markRead(id, last.seq);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [markRead]);

  /* ---- actions ---- */
  const setMsgs = (convId: string, fn: (l: Msg[]) => Msg[]) =>
    setThreads((t) => (t[convId] ? { ...t, [convId]: { ...t[convId], msgs: fn(t[convId].msgs) } } : t));

  const deliver = async (convId: string, tmp: Msg, body: Record<string, unknown>) => {
    try {
      const r = await post<{ message: Msg }>(`/api/messenger/conversations/${tmp.senderId === meId ? convId : convId}/messages`, body);
      setMsgs(r.message.convId, (l) => merge(l, r.message));
      return null;
    } catch (e) {
      setMsgs(convId, (l) => l.map((m) => (m.id === tmp.id ? { ...m, pending: false, failed: true } : m)));
      return toFailure(e).message;
    }
  };

  const send = (convId: string, text: string, files: Attached[], replyTo: Msg | null, requireAck = false) => {
    const clientId = crypto.randomUUID();
    const tmp: Msg = {
      id: `tmp:${clientId}`, clientId, seq: LATE, convId, senderId: meId, senderName: meName, text, at: new Date().toISOString(), edited: false, deleted: false,
      replyTo: replyTo ? { id: replyTo.id, senderName: replyTo.senderName, text: replyTo.text.slice(0, 120) } : null, reactions: [], files, ack: null, pending: true,
    };
    setMsgs(convId, (l) => [...l, tmp]);
    return deliver(convId, tmp, { text, fileIds: files.map((f) => f.id), replyToId: replyTo?.id, clientId, requireAck });
  };
  const retry = (m: Msg) => {
    setMsgs(m.convId, (l) => l.map((x) => (x.id === m.id ? { ...x, failed: false, pending: true } : x)));
    return deliver(m.convId, m, { text: m.text, fileIds: m.files.map((f) => f.id), replyToId: m.replyTo?.id, clientId: m.clientId });
  };
  const discard = (m: Msg) => setMsgs(m.convId, (l) => l.filter((x) => x.id !== m.id));

  const apply = async (p: Promise<{ message: Msg }>) => { const r = await p; setMsgs(r.message.convId, (l) => merge(l, r.message)); };
  const edit = (m: Msg, text: string) => apply(patch(`/api/messenger/messages/${m.id}`, { text }));
  const remove = (m: Msg) => apply(del(`/api/messenger/messages/${m.id}`));
  const react = (m: Msg, emoji: string) => apply(post(`/api/messenger/messages/${m.id}/react`, { emoji }));
  const acknowledge = (m: Msg) => apply(post(`/api/messenger/messages/${m.id}/ack`));

  const openThenLoad = async (id: string) => { await loadList(); open(id); };

  return {
    status, convs, loading, error, activeId, threads, detailTick, open, reload: loadList, loadOlder: (id: string, before: number) => loadThread(id, before),
    send, retry, discard, edit, remove, react, acknowledge,
    startDm: async (userId: string) => { const r = await chatApi.openDm(userId); await openThenLoad(r.id); },
    makeGroup: async (b: { name: string; topic?: string; memberIds: string[] }) => { const r = await chatApi.createGroup(b); await openThenLoad(r.id); },
    sendBroadcast: async (b: { audienceKey: string; text: string; requireAck: boolean }) => { const r = await chatApi.broadcast(b); await openThenLoad(r.convId); },
    setPrefs: async (id: string, b: { muted?: boolean; pinned?: boolean }) => {
      setConvs((l) => l.map((c) => (c.id === id ? { ...c, ...b } : c)));
      await chatApi.update(id, b);
    },
    bumpDetail: () => setDetailTick((n) => n + 1),
  };
}