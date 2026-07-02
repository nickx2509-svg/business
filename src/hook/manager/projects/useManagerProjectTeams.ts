"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerProjectTeams(projectId: string) {
  const [teams, setTeams] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function fetchTeams() {
    try {
      setLoading(true);

      const res = await axios.get(
        `/api/manager/project/${projectId}/connected-teams`,
      );

      setTeams(res.data.teams);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchTeams();
    }
  }, [projectId]);

  return {
    teams,
    loading,
    refetch: fetchTeams,
  };
}
