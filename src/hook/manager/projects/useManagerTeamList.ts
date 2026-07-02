"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerTeamList(projectId: string) {
  const [teams, setTeams] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchTeams() {
    try {
      setLoading(true);

      setError("");

      const res = await axios.get(
        `/api/manager/project/team-list?projectId=${projectId}`,
      );

      setTeams(res.data.teams || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load teams");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeams();
  }, []);

  return {
    teams,

    loading,

    error,

    refreshTeams: fetchTeams,
  };
}
