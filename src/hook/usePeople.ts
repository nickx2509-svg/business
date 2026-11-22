"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { get, patch, toFailure } from "../lib/api/api-client";
import { Department, Person, Team } from "../components/team/teamData";
import { Role } from "../lib/authz";


type ApiPerson = {
  id: string; name: string; email: string; image: string | null; role: Role; status: "ACTIVE" | "INACTIVE";
  jobTitle: string; departmentId: string | null; joinedAt: string | null; lastActiveAt: string | null;
  online: boolean; teamIds: string[];
};
type ApiData = {
  meId: string; meRole: Role; people: ApiPerson[];
  teams: { id: string; name: string; departmentId: string | null }[];
  departments: { id: string; name: string }[];
  seats: { used: number; max: number } | null;
};

function ago(iso: string | null) {
  if (!iso) return "Never";
  const m = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
  if (m < 5) return "Active now";
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d === 1 ? "Yesterday" : `${d}d ago`;
}

const joined = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat(undefined, { month: "short", year: "numeric" }).format(new Date(iso)) : "";

export function usePeople() {
  const [data, setData] = useState<ApiData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setData(await get<ApiData>("/api/people"));
    } catch (e) {
      setError(toFailure(e).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const people: Person[] = useMemo(
    () =>
      (data?.people ?? []).map((p) => ({
        id: p.id, name: p.name, email: p.email, role: p.role, title: p.jobTitle,
        departmentId: p.departmentId ?? "", online: p.online && p.status === "ACTIVE",
        lastActive: ago(p.lastActiveAt), open: 0, overdue: 0, verified30: 0, // filled when Tasks has a backend
        joined: joined(p.joinedAt),
      })),
    [data],
  );

  const inactiveIds = useMemo(() => new Set((data?.people ?? []).filter((p) => p.status === "INACTIVE").map((p) => p.id)), [data]);

  const teams: Team[] = useMemo(
    () =>
      (data?.teams ?? []).map((t) => ({
        id: t.id, name: t.name, description: "", departmentId: t.departmentId ?? "", leadId: null,
        memberIds: (data?.people ?? []).filter((p) => p.teamIds.includes(t.id)).map((p) => p.id),
        projects: [], onTime: 0,
      })),
    [data],
  );

  const departments: Department[] = useMemo(
    () => (data?.departments ?? []).map((d) => ({ id: d.id, name: d.name, headId: "", description: "" })),
    [data],
  );

  /* These throw on failure. The caller shows toFailure(err).message. */
  const changeRole = async (id: string, role: Role) => {
    await patch(`/api/people/${id}`, { role });
    setData((d) => d && { ...d, people: d.people.map((p) => (p.id === id ? { ...p, role } : p)) });
  };
  const changeTitle = async (id: string, jobTitle: string) => {
    await patch(`/api/people/${id}`, { jobTitle });
    setData((d) => d && { ...d, people: d.people.map((p) => (p.id === id ? { ...p, jobTitle } : p)) });
  };
  const setActive = async (id: string, active: boolean) => {
    await patch(`/api/people/${id}/status`, { status: active ? "ACTIVE" : "INACTIVE" });
    await load(); // seats and counts changed
  };

  return {
    loading, error, reload: load, meId: data?.meId ?? "", seats: data?.seats ?? null,
    people, teams, departments, inactiveIds, changeRole, changeTitle, setActive,
  };
}