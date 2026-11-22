"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { get, patch, post, toFailure } from "../../lib/api/api-client";
import { useRealtime } from "../messenger/useRealtime";

export type InboxItem = {
  id: string; kind: "chat" | "alert" | "broadcast"; source: "notification" | "conversation" | "ack"; refId: string; convId: string | null;
  title: string; sub: string; body: string; at: string; unread: boolean; path: string; needsAck: boolean; archived: boolean;
};

/* Actions throw on failure. The caller shows toFailure(err).message. */
export function useInbox() {
  const [items, setItems] = useState<InboxItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [archived, setArchived] = useState(false);
  const archivedRef = useRef(false);
  archivedRef.current = archived;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await get<{ items: InboxItem[]; unread: number }>(`/api/inbox?archived=${archivedRef.current ? 1 : 0}`);
      setItems(r.items);
      if (!archivedRef.current) setUnread(r.unread);
      setError(null);
    } catch (e) {
      setError(toFailure(e).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { setLoading(true); load(); }, [archived, load]);

  /* many events in a burst become one refresh */
  const soon = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(load, 300);
  }, [load]);

  const status = useRealtime(
    {
      "notification:new": soon as never, "notification:update": soon as never, "message:new": soon as never, "message:update": soon as never,
      "conversation:read": soon as never, "conversation:new": soon as never, "conversation:update": soon as never, "conversation:removed": soon as never,
    },
    load,
  );
  useEffect(() => {
    const vis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [load]);

  const drop = (id: string) => setItems((l) => l.filter((i) => i.id !== id));
  const mark = (id: string, v: boolean) => setItems((l) => l.map((i) => (i.id === id ? { ...i, unread: v } : i)));
  const settle = async (fn: () => Promise<unknown>) => { try { await fn(); } catch (e) { await load(); throw e; } };

  return {
    items, unread, loading, error, archived, setArchived, reload: load, status,

    markRead: async (i: InboxItem) => {
      if (!i.unread || i.needsAck) return;
      mark(i.id, false);
      setUnread((n) => Math.max(0, n - 1));
      await settle(() => (i.source === "notification" ? patch(`/api/inbox/notifications/${i.refId}`, { read: true }) : post(`/api/messenger/conversations/${i.refId}/read`, {})));
    },
    markUnread: async (i: InboxItem) => {
      if (i.source !== "notification" || i.unread) return;
      mark(i.id, true);
      setUnread((n) => n + 1);
      await settle(() => patch(`/api/inbox/notifications/${i.refId}`, { read: false }));
    },
    archive: async (i: InboxItem) => {
      if (i.source !== "notification") return;
      drop(i.id);
      if (i.unread) setUnread((n) => Math.max(0, n - 1));
      await settle(() => patch(`/api/inbox/notifications/${i.refId}`, { archived: true }));
    },
    restore: async (i: InboxItem) => { await patch(`/api/inbox/notifications/${i.refId}`, { archived: false }); await load(); },
    markAll: async () => {
      setItems((l) => l.map((i) => (i.needsAck ? i : { ...i, unread: false })));
      await settle(() => post("/api/inbox/read-all"));
      await load();
    },
    reply: async (i: InboxItem, text: string) => {
      await post(`/api/messenger/conversations/${i.refId}/messages`, { text, clientId: crypto.randomUUID() }); // sending also marks it read
      drop(i.id);
      setUnread((n) => Math.max(0, n - 1));
      load();
    },
    acknowledge: async (i: InboxItem) => {
      drop(i.id);
      setUnread((n) => Math.max(0, n - 1));
      await settle(() => post(`/api/messenger/messages/${i.refId}/ack`));
    },
  };
}