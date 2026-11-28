"use client";

import { useCallback, useEffect, useState } from "react";
import { api, del, get, patch, post, toFailure } from "../../lib/api/api-client";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Health = "AT_RISK" | "ON_TRACK" | "PLANNING" | "PAUSED" | "DONE";

export type ProjectRow = {
  id: string; key: string; name: string; description: string; status: string; visibility: "COMPANY" | "PRIVATE";
  ownerId: string; ownerName: string; startAt: string; dueAt: string; memberCount: number; progress: number; schedule: number;
  total: number; done: number; overdue: number; review: number; health: Health; reason: string; canEdit: boolean; pinned: boolean;
};
export type ListData = {
  meId: string; meRole: Role; canCreate: boolean; projects: ProjectRow[];
  options: { teams: { id: string; name: string }[]; owners: { id: string; name: string }[] };
};
export type Detail = {
  meId: string; meRole: Role;
  project: { id: string; key: string; name: string; description: string; status: string; visibility: "COMPANY" | "PRIVATE"; ownerId: string; ownerName: string; startAt: string; dueAt: string; teams: { id: string; name: string }[]; pinned: boolean };
  numbers: { total: number; done: number; review: number; overdue: number; progress: number; schedule: number; health: Health; reason: string };
  milestones: { id: string; name: string; dueAt: string | null; done: boolean }[];
  members: { id: string; name: string; role: Role; jobTitle: string; isOwner: boolean }[];
  available: { id: string; name: string; jobTitle: string }[];
  tasks: { id: string; key: string; title: string; status: string; priority: string; assignee: string; dueAt: string | null }[];
  files: { id: string; name: string; mime: string; size: number; by: string; at: string; canDelete: boolean }[];
  can: { manage: boolean; contribute: boolean; archive: boolean; addTasks: boolean; pickOwner: boolean };
};
export type ProjectInput = { name?: string; description?: string; startAt?: string; dueAt?: string; visibility?: string; status?: string; ownerId?: string; teamIds?: string[] };

const pinsChanged = () => window.dispatchEvent(new Event("argus-pins"));

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const projectApi = {
  create: (b: ProjectInput) => post<{ id: string }>("/api/projects", b),
  update: (id: string, b: ProjectInput) => patch(`/api/projects/${id}`, b),
  archive: async (id: string) => { await del(`/api/projects/${id}`); pinsChanged(); },
  remove: async (id: string) => { await del(`/api/projects/${id}?permanent=1`); pinsChanged(); },
  pin: async (id: string, value: boolean) => { await post(`/api/projects/${id}/pin`, { value }); pinsChanged(); },
  addMember: (id: string, userId: string) => post(`/api/projects/${id}/members`, { userId }),
  removeMember: (id: string, userId: string) => del(`/api/projects/${id}/members/${userId}`),
  addMilestone: (id: string, b: { name: string; dueAt?: string }) => post(`/api/projects/${id}/milestones`, b),
  setMilestone: (id: string, mid: string, b: { done?: boolean }) => patch(`/api/projects/${id}/milestones/${mid}`, b),
  removeMilestone: (id: string, mid: string) => del(`/api/projects/${id}/milestones/${mid}`),
  upload: async (id: string, file: File) => {
    const form = new FormData();
    form.append("file", file);
    return (await api.post(`/api/projects/${id}/files`, form)).data.data as { id: string };
  },
  removeFile: (id: string, fileId: string) => del(`/api/projects/${id}/files/${fileId}`),
  fileUrl: (id: string, fileId: string) => `/api/projects/${id}/files/${fileId}`,
  options: () => get<{ projects: { id: string; name: string; key: string }[] }>("/api/projects/options"),
  list: () => get<ListData>("/api/projects"),
  setStatus: (id: string, status: string, o: { force?: boolean; note?: string } = {}) => post<{ status: string }>(`/api/projects/${id}/status`, { status, ...o }),
};

export function useProjectList() {
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    try { setData(await projectApi.list()); setError(null); }
    catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}

export function useProject(id: string) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    let stale = false;
    get<Detail>(`/api/projects/${id}`)
      .then((d) => { if (!stale) { setDetail(d); setError(null); } })
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id, tick]);
  return { detail, loading, error, refresh: useCallback(() => setTick((t) => t + 1), []) };
}

/* For the sidebar: reloads whenever anyone pins or unpins */
export function usePinned() {
  const [items, setItems] = useState<{ id: string; name: string; key: string }[]>([]);
  const load = useCallback(() => { get<{ projects: { id: string; name: string; key: string }[] }>("/api/projects/pinned").then((r) => setItems(r.projects)).catch(() => undefined); }, []);
  useEffect(() => {
    load();
    window.addEventListener("argus-pins", load);
    return () => window.removeEventListener("argus-pins", load);
  }, [load]);
  return items;
}