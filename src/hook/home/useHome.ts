"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { get, toFailure } from "../../lib/api/api-client";
import { useRealtime } from "../messenger/useRealtime";

export type Row = { id: string; key: string; title: string; status: string; priority: string; dueAt: string | null; assignee: string };
export type Home = {
  meRole: "ADMIN" | "MANAGER" | "EMPLOYEE"; firstName: string;
  numbers: { open: number; overdue: number; dueToday: number; waiting: number; mine: number };
  focus: (Row & { why: string })[];
  attention: { overdue: Row[]; stuck: (Row & { hours: number })[]; gaps: { kind: "department" | "team"; name: string; href: string }[] };
  review: Row[]; reviewTotal: number;
  health: { verified30: number; onTimeRate: number | null; firstPassRate: number | null; avgDaysToFinish: number | null } | null;
  statuses: Record<string, number>;
  pulse: { created: number[]; completed: number[] } | null;
  workload: { id: string; name: string; open: number; overdue: number }[];
  deptLoad: { id: string; name: string; people: number; open: number; overdue: number }[];
  projects: { id: string; name: string; key: string; progress: number; dueAt: string; health: string; reason: string }[];
  meetings: { id: string; title: string; kind: string; startAt: string; durationMin: number; live: boolean }[];
  announcement: null | { convId: string; msgId: string; title: string; from: string; text: string; at: string; needsAck: boolean; acked: number; total: number };
  activity: { who: string; text: string; task: string; at: string }[];
  setup: null | { steps: { id: string; label: string; done: boolean; href: string }[]; doneCount: number };
  plan: null | { used: number; max: number; managersUsed: number; maxManagers: number; name: string };
};

export function useHome() {
  const [data, setData] = useState<Home | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const load = useCallback(async () => {
    try { setData(await get<Home>("/api/home")); setError(null); }
    catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  /* Home refreshes itself when something changes */
  const soon = useCallback(() => { if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(load, 800); }, [load]);
  useRealtime({ "notification:new": soon as never, "message:new": soon as never }, load);

  return { data, loading, error, reload: load };
}