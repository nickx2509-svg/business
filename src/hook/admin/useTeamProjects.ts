"use client";

import { useCallback, useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
   useTeamProjects — mirrors useDepartmentProjects' shape so
   ManageTeamProjectsModal can be built the same way as
   ManageConnectionModal's project column.

   ⚠️ ENDPOINTS ARE GUESSES. Swap the four fetch URLs below for
   your real team-project routes. Nothing else in this file, or
   in ManageTeamProjectsModal.tsx, needs to change once the URLs
   are correct — the shape returned is what the modal depends on.
───────────────────────────────────────────────────────── */

export interface TeamProject {
  _id: string;
  name: string;
  managerId?: { name: string };
  budget?: number | string;
  status?: string;
}

interface UseTeamProjectsResult {
  connectedProjects: TeamProject[];
  availableProjects: TeamProject[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  connectProject: (projectId: string) => Promise<void>;
  disconnectProject: (projectId: string) => Promise<void>;
  refetch: () => void;
}

export function useTeamProjects(teamId: string | null): UseTeamProjectsResult {
  const [connectedProjects, setConnectedProjects] = useState<TeamProject[]>([]);
  const [availableProjects, setAvailableProjects] = useState<TeamProject[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!teamId) return;
    setLoading(true);
    setError(null);
    try {
      // TODO: point these at your real endpoints
      const [connectedRes, availableRes] = await Promise.all([
        fetch(`/api/teams/${teamId}/projects`),
        fetch(`/api/teams/${teamId}/projects/available`),
      ]);

      if (!connectedRes.ok || !availableRes.ok) {
        throw new Error("Failed to load team projects");
      }

      const connectedData = await connectedRes.json();
      const availableData = await availableRes.json();

      setConnectedProjects(connectedData.projects ?? connectedData ?? []);
      setAvailableProjects(availableData.projects ?? availableData ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team projects");
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const connectProject = useCallback(
    async (projectId: string) => {
      if (!teamId) return;
      setError(null);
      try {
        const res = await fetch(`/api/teams/${teamId}/projects/${projectId}`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Failed to connect project");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to connect project");
      }
    },
    [teamId, fetchData],
  );

  const disconnectProject = useCallback(
    async (projectId: string) => {
      if (!teamId) return;
      setError(null);
      try {
        const res = await fetch(`/api/teams/${teamId}/projects/${projectId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to disconnect project");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to disconnect project");
      }
    },
    [teamId, fetchData],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    connectedProjects,
    availableProjects,
    loading,
    error,
    clearError,
    connectProject,
    disconnectProject,
    refetch: fetchData,
  };
}