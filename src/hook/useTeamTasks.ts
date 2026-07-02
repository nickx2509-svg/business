"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useTeamTasks(teamId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchTasks() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/tasks`);

      setData(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (teamId) {
      fetchTasks();
    }
  }, [teamId]);

  return {
    data,
    loading,
    error,

    refetch: fetchTasks,
  };
}
