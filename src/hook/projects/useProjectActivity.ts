"use client";

import { useEffect, useState } from "react";

import axios from "axios";

export function useProjectActivity(projectId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchActivity() {
    try {
      setLoading(true);

      setError("");

      const response = await axios.get(`/api/projects/${projectId}/activity`);

      setData(response.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load activity");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchActivity();
    }
  }, [projectId]);

  return {
    data,

    loading,

    error,

    refetch: fetchActivity,
  };
}
