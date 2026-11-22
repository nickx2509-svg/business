"use client";

import { useCallback, useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────
   useProjectMembers — the reverse direction of useEmployeeProjects:
   this one is scoped to a PROJECT and lists the people on it, each
   with who assigned them and when (an audit trail the employee-side
   hooks never needed). It also carries a separate list of employees
   who are NOT yet on the project, for the "Add Member" search.

   ⚠️ ENDPOINTS ARE GUESSES, mirroring the naming pattern of your
   existing /api/employee/[employeeId]/projects/[projectId] route:
     GET    /api/projects/:projectId/members
     POST   /api/projects/:projectId/members/:employeeId  { assignedByUserId }
     DELETE /api/projects/:projectId/members/:employeeId  { assignedByUserId }
   Point them at your real routes once built.
───────────────────────────────────────────────────────── */

export interface ConnectedProjectMember {
  _id: string; // employee id
  name: string;
  role: string; // job title
  team?: string;
  department?: string;
  assignedBy: { name: string } | null;
  addedAt: string; // ISO date string
}

export interface AvailableEmployee {
  _id: string;
  name: string;
  role: string;
  department?: string;
}

interface UseProjectMembersResult {
  connectedMembers: ConnectedProjectMember[];
  availableEmployees: AvailableEmployee[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  addMember: (employeeId: string, assignedByUserId: string) => Promise<void>;
  removeMember: (employeeId: string, assignedByUserId: string) => Promise<void>;
  refetch: () => void;
}

export function useProjectMembers(projectId: string | null): UseProjectMembersResult {
  const [connectedMembers, setConnectedMembers] = useState<ConnectedProjectMember[]>([]);
  const [availableEmployees, setAvailableEmployees] = useState<AvailableEmployee[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    setError(null);
    try {
      // TODO: point this at your real endpoint
      const res = await fetch(`/api/projects/${projectId}/members`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || data.error || "Failed to load project members");
      setConnectedMembers(data.connectedMembers ?? []);
      setAvailableEmployees(data.availableEmployees ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load project members");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addMember = useCallback(
    async (employeeId: string, assignedByUserId: string) => {
      if (!projectId) throw new Error("Project ID is missing.");
      if (!assignedByUserId) throw new Error("Assigning user ID is missing.");
      setError(null);
      try {
        const res = await fetch(`/api/projects/${projectId}/members/${employeeId}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignedByUserId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || data.error || "Failed to add member");
        await fetchData();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to add member";
        setError(message);
        throw new Error(message);
      }
    },
    [projectId, fetchData],
  );

  const removeMember = useCallback(
    async (employeeId: string, assignedByUserId: string) => {
      if (!projectId) throw new Error("Project ID is missing.");
      if (!assignedByUserId) throw new Error("Assigning user ID is missing.");
      setError(null);
      try {
        const res = await fetch(`/api/projects/${projectId}/members/${employeeId}`, {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assignedByUserId }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || data.error || "Failed to remove member");
        await fetchData();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to remove member";
        setError(message);
        throw new Error(message);
      }
    },
    [projectId, fetchData],
  );

  const clearError = useCallback(() => setError(null), []);

  return {
    connectedMembers,
    availableEmployees,
    loading,
    error,
    clearError,
    addMember,
    removeMember,
    refetch: fetchData,
  };
}