"use client";

import { useCallback, useEffect, useState } from "react";
import { get } from "../../lib/api/api-client";
import { useRealtime } from "../messenger/useRealtime";

/* Who is online right now, and when someone was last seen. Updates live. */
export function usePresence(seenFor?: string) {
  const [online, setOnline] = useState<Set<string>>(new Set());
  const [seen, setSeen] = useState<Record<string, string>>({});

  const load = useCallback(() => {
    get<{ online: string[]; seen: Record<string, string> }>(`/api/presence${seenFor ? `?ids=${seenFor}` : ""}`).then((r) => { setOnline(new Set(r.online)); setSeen((s) => ({ ...s, ...r.seen })); }).catch(() => undefined);
  }, [seenFor]);
  useEffect(() => { load(); }, [load]);

  useRealtime({
    "presence:update": (p: { userId: string; online: boolean; at: number }) => {
      setOnline((s) => { const n = new Set(s); if (p.online) n.add(p.userId); else n.delete(p.userId); return n; });
      if (!p.online) setSeen((m) => ({ ...m, [p.userId]: new Date(p.at).toISOString() }));
    },
  }, load);

  return { isOnline: (id: string) => online.has(id), lastSeen: (id: string) => seen[id] ?? null };
}