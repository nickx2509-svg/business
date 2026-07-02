"use client";

import axios from "axios";

import { useState } from "react";

export function useConnectProjectTeam() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function connectTeam(
    projectId: string,

    teamId: string,
  ) {
    try {
      setLoading(true);

      setError("");

      await axios.post(`/api/projects/${projectId}/connect-team`, {
        teamId,
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to connect team");
    } finally {
      setLoading(false);
    }
  }

  return {
    connectTeam,

    loading,

    error,
  };
}
