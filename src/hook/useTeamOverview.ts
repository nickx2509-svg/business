"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useTeamOverview(teamId: string) {
  const [overview, setOverview] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchOverview() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/overview`);

      setOverview(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to fetch overview");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (teamId) {
      fetchOverview();
    }
  }, [teamId]);

  return {
    overview,
    loading,
    error,
    refetch: fetchOverview,
  };
}
