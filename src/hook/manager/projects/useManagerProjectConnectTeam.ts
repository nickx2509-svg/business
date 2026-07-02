"use client";

import axios from "axios";
import { useState } from "react";

export function useManagerProjectConnectTeam() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function connectTeam(projectId: string, teamId: string) {
    try {
      setLoading(true);
      setError("");

      await axios.post(`/api/manager/project/${projectId}/connect-team`, {
        teamId,
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to connect team");
    } finally {
      setLoading(false);
    }
  }

  async function disconnectTeam(projectId: string, teamId: string) {
    try {
      setLoading(true);
      setError("");

      await axios.delete(`/api/manager/project/${projectId}/connect-team`, {
        data: {
          teamId,
        },
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to disconnect team");
    } finally {
      setLoading(false);
    }
  }

  return {
    connectTeam,
    disconnectTeam,
    loading,
    error,
  };
}
