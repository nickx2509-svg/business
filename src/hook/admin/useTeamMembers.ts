"use client";

import { useCallback, useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
   useTeamMembers — same contract as useTeamProjects so
   ManageMembersModal can follow the identical pattern.

   ⚠️ ENDPOINTS ARE GUESSES. Point the four fetch calls below at
   your real member endpoints. Nothing else needs to change once
   the URLs and response shape line up.
───────────────────────────────────────────────────────── */

export interface TeamMember {
  _id: string;
  name: string;
  email?: string;
  role?: string; // job title, e.g. "Product Designer"
  isLead?: boolean;
  avatarUrl?: string;
}

interface UseTeamMembersResult {
  connectedMembers: TeamMember[];
  availableMembers: TeamMember[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  addMember: (memberId: string) => Promise<void>;
  removeMember: (memberId: string) => Promise<void>;
  refetch: () => void;
}

export function useTeamMembers(teamId: string | null): UseTeamMembersResult {
  const [connectedMembers, setConnectedMembers] = useState<TeamMember[]>([]);
  const [availableMembers, setAvailableMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!teamId) return;
    setLoading(true);
    setError(null);
    try {
      // TODO: point these at your real endpoints
      const [connectedRes, availableRes] = await Promise.all([
        fetch(`/api/teams/${teamId}/members`),
        fetch(`/api/teams/${teamId}/members/available`),
      ]);

      if (!connectedRes.ok || !availableRes.ok) {
        throw new Error("Failed to load team members");
      }

      const connectedData = await connectedRes.json();
      const availableData = await availableRes.json();

      setConnectedMembers(connectedData.members ?? connectedData ?? []);
      setAvailableMembers(availableData.members ?? availableData ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load team members");
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addMember = useCallback(
    async (memberId: string) => {
      if (!teamId) return;
      setError(null);
      try {
        const res = await fetch(`/api/teams/${teamId}/members/${memberId}`, {
          method: "POST",
        });
        if (!res.ok) throw new Error("Failed to add member");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to add member");
      }
    },
    [teamId, fetchData],
  );

  const removeMember = useCallback(
    async (memberId: string) => {
      if (!teamId) return;
      setError(null);
      try {
        const res = await fetch(`/api/teams/${teamId}/members/${memberId}`, {
          method: "DELETE",
        });
        if (!res.ok) throw new Error("Failed to remove member");
        await fetchData();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to remove member");
      }
    },
    [teamId, fetchData],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    connectedMembers,
    availableMembers,
    loading,
    error,
    clearError,
    addMember,
    removeMember,
    refetch: fetchData,
  };
}