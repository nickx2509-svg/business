import { useState } from "react";
import axios from "axios";

interface UpdateTeamPayload {
  name: string;
  description: string;
  managerId: string;
  departmentId: string;
  status: string;
}

export function useEditTeam() {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function getTeam(teamId: string) {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(`/api/admin/teams/${teamId}/edit`);

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ?? err.message ?? "Failed to load team.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }

  async function updateTeam(teamId: string, payload: UpdateTeamPayload) {
    setIsSaving(true);
    setError(null);

    try {
      const { data } = await axios.patch(
        `/api/admin/teams/${teamId}/edit`,
        payload,
      );

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ??
            err.message ??
            "Failed to update team.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    getTeam,
    updateTeam,
    loading,
    isSaving,
    error,
  };
}
