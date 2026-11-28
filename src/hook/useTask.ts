"use client";

import { useCallback, useEffect, useState } from "react";
import { api, get, patch, post, del, toFailure } from "../lib/api/api-client";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Status = "QUEUED" | "COMMITTED" | "IN_FOCUS" | "PROOF_REQUIRED" | "AWAITING_VERIFICATION" | "VERIFIED" | "REJECTED" | "CLOSED";
export type Priority = "URGENT" | "HIGH" | "MEDIUM" | "LOW";
export type Person = { id: string; name: string };
export type TaskRow = {
  id: string; key: string; title: string; status: Status; priority: Priority; dueAt: string | null; overdue: boolean;
  assignee: Person; createdBy: Person; selfAssigned: boolean; proofRequired: boolean;
  startAt: string | null; doFirst: boolean;
};
export type ListData = {
  meId: string; meRole: Role; tabs: string[]; counts: Record<string, number>; page: number; pageSize: number; total: number; tasks: TaskRow[];
};
export type ListQuery = { tab: string; q: string; status: string; priority: string; sort: string; page: number };

export type TaskFile = { id: string; kind: "MATERIAL" | "PROOF"; name: string; mime: string; size: number; by: string; at: string; canDelete: boolean };
export type Detail = {
  task: {
    id: string; key: string; title: string; description: string; status: Status; priority: Priority; dueAt: string | null; overdue: boolean;
    proofRequired: boolean; selfAssigned: boolean; assignee: Person; createdBy: Person; createdAt: string;
    startAt: string | null; doFirst: boolean;
  };
  events: { id: string; kind: "EVENT" | "COMMENT" | "PROOF_NOTE"; actor: string; text: string; at: string }[];
  files: TaskFile[];
  actions: { id: string; label: string; tone: "primary" | "default" | "danger"; needsNote: boolean }[];
  can: { edit: boolean; reassign: boolean; addMaterial: boolean; addProof: boolean; comment: boolean };
};
export type Candidate = { id: string; name: string; jobTitle: string; role: Role; open: number; isYou: boolean };

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const taskApi = {
  create: (b: { title: string; description?: string; assigneeId?: string; priority?: Priority; dueAt?: string | null; proofRequired?: boolean }) =>
    post<{ id: string; key: string }>("/api/tasks", b),
  update: (id: string, b: Record<string, unknown>) => patch(`/api/tasks/${id}`, b),
  transition: (id: string, action: string, note?: string) => post<{ status: Status }>(`/api/tasks/${id}/transition`, { action, note }),
  comment: (id: string, text: string) => post(`/api/tasks/${id}/comments`, { text }),
  upload: async (id: string, kind: "MATERIAL" | "PROOF", file: File) => {
    const form = new FormData();
    form.append("kind", kind);
    form.append("file", file);
    return (await api.post(`/api/tasks/${id}/files`, form)).data.data as { id: string };
  },
  setFirst: (id: string, value: boolean) => post<{ doFirst: boolean }>(`/api/tasks/${id}/first`, { value }),
  removeFile: (id: string, fileId: string) => del(`/api/tasks/${id}/files/${fileId}`),
  fileUrl: (id: string, fileId: string) => `/api/tasks/${id}/files/${fileId}`,
  options: () => get<{ projects: { id: string; name: string; key: string; people: string[] }[]; teams: { id: string; name: string; people: string[] }[] }>("/api/tasks/options"),
  assignees: (q: string) => get<{ suggested: boolean; people: Candidate[] }>(`/api/tasks/assignees?q=${encodeURIComponent(q)}`),
};

export function useTaskList(q: ListQuery) {
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  const key = JSON.stringify(q);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    const p = new URLSearchParams();
    Object.entries(q).forEach(([k, v]) => v !== "" && p.set(k, String(v)));
    get<ListData>(`/api/tasks?${p}`)
      .then((d) => { if (!stale) { setData(d); setError(null); } })
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, tick]);

  return { data, loading, error, reload: useCallback(() => setTick((t) => t + 1), []) };
}

export function useTask(id: string | null) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!id) { setDetail(null); return; }
    let stale = false;
    setLoading(true);
    get<Detail>(`/api/tasks/${id}`)
      .then((d) => { if (!stale) { setDetail(d); setError(null); } })
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id, tick]);

  return { detail, loading, error, refresh: useCallback(() => setTick((t) => t + 1), []) };
}