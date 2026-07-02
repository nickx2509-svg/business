// /hooks/projects/useProjectOverview.ts

"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useProjectOverview(projectId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  async function fetchOverview() {
    try {
      setLoading(true);

      setError(null);

      const res = await axios.get(`/api/projects/${projectId}/overview`, {
        withCredentials: true,
      });

      setData(res.data);
    } catch (err: any) {
      console.log(err);

      setError(err?.response?.data?.message || "Failed to fetch overview");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchOverview();
    }
  }, [projectId]);

  return {
    data,

    loading,

    error,

    refetch: fetchOverview,
  };
}
