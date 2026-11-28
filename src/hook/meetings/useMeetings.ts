"use client";

import { useCallback, useEffect, useState } from "react";
import { del, get, patch, post, toFailure } from "../../lib/api/api-client";
import { useRealtime } from "../messenger/useRealtime";
export type Kind = "MEETING" | "HUDDLE" | "VERIFICATION";
export type Phase = "upcoming" | "open" | "ended" | "cancelled";
export type MeetingItem = {
  id: string; title: string; kind: Kind; startAt: string; durationMin: number; agenda: string; phase: Phase; live: boolean; code: string;
  isHost: boolean; hostName: string; people: number; peopleNames: string[]; task: { key: string; title: string } | null;
  notes: string; actions: { id: string; text: string; assignee: string; done: boolean }[]; attended: number;
};
export type ListData = { meId: string; meRole: "ADMIN" | "MANAGER" | "EMPLOYEE"; upcoming: MeetingItem[]; past: MeetingItem[] };
export type Detail = {
  id: string; title: string; kind: Kind; phase: Phase; startAt: string; durationMin: number; agenda: string; code: string;
  host: { id: string; name: string }; isHost: boolean;
  members: { id: string; name: string; jobTitle: string; joined: boolean; isHost: boolean }[];
  task: { id: string; key: string; title: string; status: string } | null;
  notes: string; actions: { id: string; text: string; assigneeId: string; assignee: string; done: boolean; canRemove: boolean }[];
};

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const meetingApi = {
  create: (b: { kind?: Kind; title?: string; now?: boolean; startAt?: string; durationMin?: number; invitedIds?: string[]; taskId?: string; agenda?: string }) => post<{ id: string }>("/api/meetings", b),
  join: (id: string) => post<{ token: string; url: string }>(`/api/meetings/${id}/join`),
  end: (id: string) => post(`/api/meetings/${id}/end`),
  cancel: (id: string) => del(`/api/meetings/${id}`),
  update: (id: string, b: { notes?: string; inviteIds?: string[]; addAction?: { text: string; assigneeId: string }; removeAction?: string }) => patch(`/api/meetings/${id}`, b),
  makeTasks: (id: string) => post<{ created: number; failed: { text: string; error: string }[] }>(`/api/meetings/${id}/tasks`),
  lookup: (code: string) => get<{ id: string }>(`/api/meetings/lookup?code=${encodeURIComponent(code)}`),
};

export function useMeetingList() {
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try { setData(await get<ListData>("/api/meetings")); setError(null); }
    catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  useRealtime({ "meeting:update": (() => reload()) as never }, reload);
  return { data, loading, error, reload };
}

export function useMeeting(id: string) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let stale = false;
    get<Detail>(`/api/meetings/${id}`)
      .then((d) => { if (!stale) { setDetail(d); setError(null); } })
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id, tick]);
  useRealtime({ "meeting:update": ((p: { id: string }) => { if (p.id === id) setTick((t) => t + 1); }) as never }, () => setTick((t) => t + 1));
  return { detail, loading, error, refresh: useCallback(() => setTick((t) => t + 1), []) };
}