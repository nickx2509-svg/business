"use client";

import { useCallback, useState } from "react";

/* ─────────────────────────────────────────────────────────
   useGlobalJobTitle — one mutation, not a list, so this hook
   is deliberately smaller than useTeamMembers/useTeamProjects:
   no connected/available lists to fetch, just "update this
   person's title" with loading + error state.

   ⚠️ ENDPOINT IS A GUESS. Point it at your real route. The hook
   throws on failure so ManageGlobalJobTitleModal's existing
   try/catch (it already has one) shows the error inline —
   nothing in the modal needs to change.
───────────────────────────────────────────────────────── */

interface UseGlobalJobTitleResult {
  updating: boolean;
  error: string | null;
  clearError: () => void;
  updateJobTitle: (employeeId: string, jobTitle: string) => Promise<void>;
}

export function useGlobalJobTitle(): UseGlobalJobTitleResult {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateJobTitle = useCallback(async (employeeId: string, jobTitle: string) => {
    setUpdating(true);
    setError(null);
    try {
      // TODO: point this at your real endpoint
      const res = await fetch(`/api/employee/${employeeId}/job-title`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle }),
      });
      if (!res.ok) throw new Error("Failed to update job title");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to update job title";
      setError(message);
      throw new Error(message);
    } finally {
      setUpdating(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);

  return { updating, error, clearError, updateJobTitle };
}