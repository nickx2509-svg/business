"use client";

import { useCallback, useEffect, useState } from "react";
import { del, get, patch, post, toFailure } from "../../lib/api/api-client";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";
export type TeamRow = {
  id: string; name: string; description: string; departmentId: string | null; departmentName: string | null;
  leadId: string | null; leadName: string | null; memberCount: number; memberNames: string[]; online: number; canEdit: boolean;
};
export type ListData = {
  meId: string; meRole: Role; canCreate: boolean; teams: TeamRow[];
  allDepartments: { id: string; name: string }[]; createDepartments: { id: string; name: string }[]; leads: { id: string; name: string }[];
};
export type TeamMember = { id: string; name: string; jobTitle: string; role: Role; online: boolean; isLead: boolean };
export type Detail = {
  id: string; name: string; description: string; department: { id: string; name: string } | null; leadId: string | null;
  members: TeamMember[]; available: { id: string; name: string; jobTitle: string }[];
  projects: { id: string; name: string; status: string }[]; canEdit: boolean; canAdmin: boolean;
};

/* Every action throws on failure. The caller shows toFailure(err).message. */
export const teamApi = {
  create: (b: { name: string; description?: string; departmentId?: string | null; leadId?: string | null }) => post<{ id: string }>("/api/teams", b),
  update: (id: string, b: { name?: string; description?: string; departmentId?: string | null; leadId?: string | null }) => patch(`/api/teams/${id}`, b),
  archive: (id: string) => del(`/api/teams/${id}`),
  addMember: (id: string, userId: string) => post(`/api/teams/${id}/members`, { userId }),
  removeMember: (id: string, userId: string) => del(`/api/teams/${id}/members/${userId}`),
};

export function useTeams() {
  const [data, setData] = useState<ListData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const reload = useCallback(async () => {
    setError(null);
    try { setData(await get<ListData>("/api/teams")); }
    catch (e) { setError(toFailure(e).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { reload(); }, [reload]);
  return { data, loading, error, reload };
}

export function useTeam(id: string | null) {
  const [detail, setDetail] = useState<Detail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tick, setTick] = useState(0);
  useEffect(() => {
    if (!id) { setDetail(null); return; }
    let stale = false;
    setLoading(true); setError(null);
    get<Detail>(`/api/teams/${id}`)
      .then((d) => !stale && setDetail(d))
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id, tick]);
  return { detail, loading, error, refresh: () => setTick((t) => t + 1) };
}