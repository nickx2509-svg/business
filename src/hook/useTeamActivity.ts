"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useTeamActivity(teamId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchActivity() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/activity`);

      setData(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load activity");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (teamId) {
      fetchActivity();
    }
  }, [teamId]);

  return {
    data,

    loading,

    error,

    refetch: fetchActivity,
  };
}
