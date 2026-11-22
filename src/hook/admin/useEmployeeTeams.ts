"use client";

import { useCallback, useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
   useEmployeeTeams — one call gets every team the org has,
   each already flagged with whether this person is on it and
   who leads it. That's different from useTeamMembers/useTeamProjects
   (which split into two separate connected/available lists) because
   the modal here renders one unified, sorted list rather than a
   two-column transfer view — so the data shape matches: one array,
   one `connected` boolean per row.

   ⚠️ ENDPOINTS ARE GUESSES. Point them at your real routes. The
   response shape each team needs is:
     { _id, name, lead: { name } | null, memberCount, connected }
───────────────────────────────────────────────────────── */

export interface EmployeeTeamOption {
  _id: string;
  name: string;
  lead: { name: string } | null;
  memberCount: number;
  connected: boolean;
}

interface UseEmployeeTeamsResult {
  teams: EmployeeTeamOption[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  addTeam: (teamId: string) => Promise<void>;
  removeTeam: (teamId: string) => Promise<void>;
  refetch: () => void;
}

export function useEmployeeTeams(employeeId: string | null): UseEmployeeTeamsResult {
  const [teams, setTeams] = useState<EmployeeTeamOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!employeeId) return;
    setLoading(true);
    setError(null);
    try {
      // TODO: point this at your real endpoint
      const res = await fetch(`/api/employee/${employeeId}/team-options`);
      if (!res.ok) throw new Error("Failed to load teams");
      const data = await res.json();
      setTeams(data.teams ?? data ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load teams");
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addTeam = useCallback(
    async (teamId: string) => {
      if (!employeeId) return;
      setError(null);
      try {
        const res = await fetch(`/api/employee/${employeeId}/teams/${teamId}`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Failed to add to team");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add to team");
      }
    },
    [employeeId, fetchData],
  );

  const removeTeam = useCallback(
    async (teamId: string) => {
      if (!employeeId) return;
      setError(null);
      try {
        const res = await fetch(`/api/employee/${employeeId}/teams/${teamId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to remove from team");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to remove from team");
      }
    },
    [employeeId, fetchData],
  );

  const clearError = useCallback(() => setError(null), []);

  return { teams, loading, error, clearError, addTeam, removeTeam, refetch: fetchData };
}