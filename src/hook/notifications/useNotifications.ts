"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { get, post } from "../../lib/api/api-client";
import { toFailure } from "../../lib/api/api-client";
import { useRealtime } from "../messenger/useRealtime";

export type Note = {
  id: string; type: string; category: string; title: string; body: string; link: string;
  at: string; unread: boolean; archived: boolean; actor: string;
};
export type Feed = { items: Note[]; nextCursor: string | null; counts: Record<string, number>; categories: string[] };
export type Query = { filter: "all" | "unread" | "archived"; category: string; q: string };

const url = (q: Partial<Query> & { cursor?: string | null; limit?: number }) => {
  const p = new URLSearchParams();
  Object.entries(q).forEach(([k, v]) => v !== undefined && v !== null && v !== "" && p.set(k, String(v)));
  return `/api/notifications?${p}`;
};
const act = (ids: string[], action: "read" | "unread" | "archive" | "restore") => post("/api/notifications/bulk", { ids, action });

/* ---------------- the header bell: latest 8 ---------------- */
export function useBell() {
  const [items, setItems] = useState<Note[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try {
      const r = await get<Feed>(url({ filter: "all", limit: 8 }));
      setItems(r.items); setUnread(r.counts.all ?? 0); setError(null);
    } catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const soon = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(load, 300); }, [load]);
  const status = useRealtime({ "notification:new": soon as never, "notification:update": soon as never }, load);
  useEffect(() => {
    const vis = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [load]);

  return {
    items, unread, loading, error, status, reload: load,
    markRead: async (n: Note) => {
      if (!n.unread) return;
      setItems((l) => l.map((i) => (i.id === n.id ? { ...i, unread: false } : i)));
      setUnread((c) => Math.max(0, c - 1));
      try { await act([n.id], "read"); } catch { load(); }
    },
    markAll: async () => {
      setItems((l) => l.map((i) => ({ ...i, unread: false }))); setUnread(0);
      try { await post("/api/notifications/read-all", {}); } catch { load(); }
    },
  };
}

/* ---------------- the full page: filters, history, load more ---------------- */
export function useFeed(q: Query) {
  const [items, setItems] = useState<Note[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [counts, setCounts] = useState<Record<string, number>>({ all: 0 });
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const run = useRef(0);
  const key = JSON.stringify(q);
  const qRef = useRef(q);
  qRef.current = q;

  const load = useCallback(async (silent = false) => {
    const id = ++run.current;
    if (!silent) setLoading(true);
    try {
      const r = await get<Feed>(url({ ...qRef.current, limit: 20 }));
      if (id !== run.current) return; // an older answer arrived late
      setItems((cur) => {
        if (!silent) return r.items;
        // a live refresh replaces the first page and keeps what was loaded further down
        const fresh = new Map(r.items.map((i) => [i.id, i]));
        const tail = cur.filter((i) => !fresh.has(i.id) && r.items.length && i.at < r.items[r.items.length - 1].at);
        return [...r.items, ...tail];
      });
      if (!silent || !next) setNext(r.nextCursor);
      setCounts(r.counts); setCategories(r.categories); setError(null);
    } catch (e) { if (id === run.current) setError(toFailure(e).message); }
    finally { if (id === run.current) setLoading(false); }
  }, [next]);

  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const soon = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => load(true), 300); }, [load]);
  const status = useRealtime({ "notification:new": soon as never, "notification:update": soon as never }, () => load(true));

  const loadMore = async () => {
    if (!next || more) return;
    setMore(true);
    try {
      const r = await get<Feed>(url({ ...q, limit: 20, cursor: next }));
      setItems((l) => { const seen = new Set(l.map((i) => i.id)); return [...l, ...r.items.filter((i) => !seen.has(i.id))]; });
      setNext(r.nextCursor);
    } catch (e) { setError(toFailure(e).message); }
    finally { setMore(false); }
  };

  /* Actions throw on failure. The caller shows toFailure(err).message. */
  const change = async (ids: string[], action: "read" | "unread" | "archive" | "restore") => {
    const set = new Set(ids);
    setItems((l) => (action === "archive" || action === "restore" ? l.filter((i) => !set.has(i.id)) : l.map((i) => (set.has(i.id) ? { ...i, unread: action === "unread" } : i))));
    try { await act(ids, action); await load(true); } catch (e) { await load(); throw e; }
  };

  return {
    items, counts, categories, loading, more, error, status, hasMore: !!next, reload: () => load(), loadMore, change,
    markAll: async (category?: string) => { await post("/api/notifications/read-all", { category }); await load(true); },
  };
}