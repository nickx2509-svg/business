"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api, del, get, patch, post, toFailure } from "../../lib/api/api-client";
import { useRealtime } from "./useRealtime";

export type Conv = { id: string; key: string; kind: "DM" | "GROUP" | "BROADCAST"; name: string; peerId: string | null; online: boolean; members: number; lastText: string; lastAt: string | null; unread: number };
export type Person = { id: string; name: string; jobTitle: string; role: string; online: boolean };
export type Audience = { key: string; label: string };
export type Msg = {
  id: string; seq: number; convId: string; clientId: string | null; senderId: string; senderName: string; text: string; at: string; edited: boolean; deleted: boolean;
  replyTo: { id: string; senderName: string; text: string } | null; reactions: { emoji: string; userIds: string[] }[];
  files: { id: string; name: string; size: number; mime: string }[]; ack: { by: string[]; total: number } | null; pending?: boolean; failed?: boolean;
};
export type Inbox = { meId: string; conversations: Conv[]; people: Person[]; audiences: Audience[] };
type Thread = { msgs: Msg[]; loaded: boolean; loading: boolean; error: string | null; hasMore: boolean; lastRead: number };
const blank: Thread = { msgs: [], loaded: false, loading: false, error: null, hasMore: false, lastRead: 0 };

const order = (l: Msg[]) => [...l].sort((a, b) => (a.pending ? 9e15 : a.seq) - (b.pending ? 9e15 : b.seq));
const race = <T,>(p: Promise<T>) => Promise.race([p, new Promise<never>((_, r) => setTimeout(() => r(new Error("The server took too long to answer.")), 15000))]);
const msgOf = (e: unknown) => (e instanceof Error && !("response" in e) ? e.message : toFailure(e).message);
const idOf = (r: { id?: string; convId?: string; conversationId?: string }) => r.id ?? r.convId ?? r.conversationId ?? "";
const byRecent = (a: Conv, b: Conv) => +new Date(b.lastAt ?? 0) - +new Date(a.lastAt ?? 0);

export function useChat(activeId: string | null) {
  const [data, setData] = useState<Inbox | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [threads, setThreads] = useState<Record<string, Thread>>({});
  const active = useRef(activeId); active.current = activeId;
  const dataRef = useRef<Inbox | null>(null); dataRef.current = data;
  const me = useRef("");
  const marked = useRef<Record<string, number>>({});

  const upd = useCallback((id: string, fn: (t: Thread) => Thread) => setThreads((s) => ({ ...s, [id]: fn(s[id] ?? blank) })), []);

  const reload = useCallback(async () => {
    try { const r = await race(get<Inbox>("/api/messenger/inbox")); me.current = r.meId; setData(r); setError(null); return r; }
    catch (e) { setError(msgOf(e)); return null; }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);

  const markRead = useCallback((id: string, seq: number) => {
    if (seq > 0 && (marked.current[id] ?? 0) >= seq) return; // already told the server
    marked.current[id] = seq;
    setData((d) => d && { ...d, conversations: d.conversations.map((c) => (c.id === id ? { ...c, unread: 0 } : c)) });
    post(`/api/messenger/conversations/${id}/read`, { seq }).catch(() => { marked.current[id] = 0; });
  }, []);

  const loadThread = useCallback(async (id: string, before?: number) => {
    upd(id, (t) => ({ ...t, loading: true, error: null }));
    try {
      const r = await race(get<{ messages: Msg[]; hasMore: boolean; lastReadSeq: number }>(`/api/messenger/conversations/${id}/messages${before ? `?before=${before}` : ""}`));
      upd(id, (t) => {
        const keep = t.msgs.filter((m) => m.pending || m.failed);
        const all = before ? [...r.messages, ...t.msgs] : [...r.messages, ...keep];
        const seen = new Set<string>();
        return { msgs: order(all.filter((m) => (seen.has(m.id) ? false : (seen.add(m.id), true)))), loaded: true, loading: false, error: null, hasMore: before ? r.hasMore : (t.loaded && t.msgs.length > r.messages.length ? t.hasMore : r.hasMore), lastRead: t.loaded ? t.lastRead : r.lastReadSeq };
      });
      if (!before && active.current === id && r.messages.length) markRead(id, r.messages[r.messages.length - 1].seq);
    } catch (e) { upd(id, (t) => ({ ...t, loading: false, error: msgOf(e) })); }
  }, [markRead, upd]);

  useEffect(() => { if (activeId && !threads[activeId]?.loaded && !threads[activeId]?.loading) loadThread(activeId); }, [activeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const merge = useCallback((convId: string, m: Msg) => upd(convId, (t) => {
    const i = t.msgs.findIndex((x) => x.id === m.id || (m.clientId && x.clientId === m.clientId));
    return { ...t, msgs: order(i >= 0 ? t.msgs.map((x, k) => (k === i ? m : x)) : [...t.msgs, m]) };
  }), [upd]);

  const bump = (m: Msg) => setData((d) => d && {
    ...d, conversations: d.conversations.map((c) => c.id === m.convId
      ? { ...c, lastText: m.text || "Attachment", lastAt: m.at, unread: m.senderId !== me.current && active.current !== m.convId ? c.unread + 1 : c.unread } : c).sort(byRecent),
  });

  const refreshAll = useCallback(() => { reload(); if (active.current) loadThread(active.current); }, [reload, loadThread]);

  const status = useRealtime({
    "message:new": (p: { convId: string; message: Msg }) => {
      if (!dataRef.current?.conversations.some((c) => c.id === p.convId)) reload(); // a conversation this page has not seen yet
      merge(p.convId, p.message); bump(p.message);
      if (active.current === p.convId && p.message.senderId !== me.current) markRead(p.convId, p.message.seq);
    },
    "message:update": (p: { convId: string; message: Msg }) => merge(p.convId, p.message),
    "conversation:new": () => reload(),
    "conversation:removed": () => reload(),
    "inbox:update": () => reload(),
    "conversation:read": (p: { convId: string }) => setData((d) => d && { ...d, conversations: d.conversations.map((c) => (c.id === p.convId ? { ...c, unread: 0 } : c)) }),
  }, refreshAll);

  /* safety net 1: while the socket is down, keep polling */
  useEffect(() => { if (status === "live") return; const t = setInterval(refreshAll, 6000); return () => clearInterval(t); }, [status, refreshAll]);
  /* safety net 2: coming back to the tab refreshes */
  useEffect(() => { const f = () => document.visibilityState === "visible" && refreshAll(); document.addEventListener("visibilitychange", f); return () => document.removeEventListener("visibilitychange", f); }, [refreshAll]);

  /* Every action below throws on failure. The screen shows the message. */
  const send = async (convId: string, text: string, o: { replyToId?: string | null; fileIds?: string[]; requireAck?: boolean } = {}) => {
    const clientId = crypto.randomUUID();
    merge(convId, { id: `tmp-${clientId}`, seq: 0, convId, clientId, senderId: me.current, senderName: "You", text, at: new Date().toISOString(), edited: false, deleted: false, replyTo: null, reactions: [], files: [], ack: null, pending: true });
    try { const r = await post<{ message: Msg }>(`/api/messenger/conversations/${convId}/messages`, { text, clientId, ...o }); merge(convId, r.message); bump(r.message); }
    catch (e) { upd(convId, (t) => ({ ...t, msgs: t.msgs.map((m) => (m.clientId === clientId ? { ...m, pending: false, failed: true } : m)) })); throw e; }
  };
  const discard = (convId: string, clientId: string | null) => upd(convId, (t) => ({ ...t, msgs: t.msgs.filter((m) => m.clientId !== clientId) }));

  return {
    data, loading, error, threads, status, reload, loadThread, send, discard,
    older: (id: string) => { const f = threads[id]?.msgs.find((m) => !m.pending); if (f) loadThread(id, f.seq); },
    edit: async (m: Msg, text: string) => merge(m.convId, (await patch<{ message: Msg }>(`/api/messenger/messages/${m.id}`, { text })).message),
    remove: async (m: Msg) => merge(m.convId, (await del<{ message: Msg }>(`/api/messenger/messages/${m.id}`)).message),
    react: async (m: Msg, emoji: string) => merge(m.convId, (await post<{ message: Msg }>(`/api/messenger/messages/${m.id}/react`, { emoji })).message),
    ack: async (m: Msg) => merge(m.convId, (await post<{ message: Msg }>(`/api/messenger/messages/${m.id}/ack`)).message),
    upload: async (convId: string, f: File) => { const fd = new FormData(); fd.append("file", f); return (await api.post(`/api/messenger/conversations/${convId}/files`, fd)).data.data as { id: string; name: string; size: number }; },
    startDm: async (userId: string) => { const id = idOf(await post("/api/messenger/dm", { userId })); const r = await reload(); return r?.conversations.find((c) => c.id === id) ?? null; },
    makeGroup: async (name: string, ids: string[]) => { const id = idOf(await post("/api/messenger/conversations", { name, memberIds: ids, userIds: ids })); const r = await reload(); return r?.conversations.find((c) => c.id === id) ?? null; },
    broadcast: async (audienceKey: string, text: string, requireAck: boolean) => { const r = await post<{ convId?: string; message?: { convId: string } }>("/api/messenger/broadcasts", { audienceKey, text, requireAck }); const id = r.convId ?? r.message?.convId ?? ""; const x = await reload(); return x?.conversations.find((c) => c.id === id) ?? null; },
    rename: async (id: string, name: string) => { await patch(`/api/messenger/conversations/${id}`, { name }); reload(); },
    leave: async (id: string) => { await post(`/api/messenger/conversations/${id}/leave`); reload(); },
  };
}