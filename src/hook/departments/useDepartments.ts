"use client";

import { useCallback, useEffect, useState } from "react";
import { del, get, patch, post, toFailure } from "../../lib/api/api-client";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type Member = { id: string; name: string; jobTitle: string; role: Role; departmentId: string | null };
export type DeptRow = {
  id: string; name: string; description: string; headId: string | null; headName: string | null;
  people: number; teams: number; direct: number; canEdit: boolean;
};
export type ListData = { meId: string; meRole: Role; canCreate: boolean; departments: DeptRow[]; people: Member[] };
export type Detail = {
  id: string; name: string; description: string; head: Member | null; canEdit: boolean; canRename: boolean;
  teams: { id: string; name: string; description: string; members: Member[] }[];
  direct: Member[]; projects: { id: string; name: string; status: string }[];
  stats: { people: number; teams: number; direct: number };
};

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const deptApi = {
  create: (b: { name: string; description?: string; headId?: string | null }) => post<{ id: string }>("/api/departments", b),
  update: (id: string, b: { name?: string; description?: string; headId?: string | null }) => patch(`/api/departments/${id}`, b),
  remove: (id: string) => del(`/api/departments/${id}`),
  addPerson: (id: string, userId: string) => post(`/api/departments/${id}/members`, { userId }),
  removePerson: (id: string, userId: string) => del(`/api/departments/${id}/members/${userId}`),
  createTeam: (id: string, b: { name: string; description?: string }) => post(`/api/departments/${id}/teams`, b),
  addToTeam: (id: string, teamId: string, userId: string) => post(`/api/departments/${id}/teams/${teamId}/members`, { userId }),
  removeFromTeam: (id: string, teamId: string, userId: string) => del(`/api/departments/${id}/teams/${teamId}/members/${userId}`),
};

export function useDepartments() {
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try { setData(await get<ListData>("/api/departments")); }
    catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}

/* Loads one department. refresh() reloads it after an action. A slow answer for a department you left is ignored. */
export function useDepartment(id: string | null) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!id) { setDetail(null); return; }
    let stale = false;
    setLoading(true);
    setError(null);
    get<Detail>(`/api/departments/${id}`)
      .then((d) => !stale && setDetail(d))
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id, tick]);

  return { detail, loading, error, refresh: () => setTick((t) => t + 1) };
}