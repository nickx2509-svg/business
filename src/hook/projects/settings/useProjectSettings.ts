"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useProjectSettings(projectId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchSettings() {
    try {
      setLoading(true);

      setError("");

      const response = await axios.get(`/api/projects/${projectId}/settings`, {
        withCredentials: true,
      });

      setData(response.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load settings");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchSettings();
    }
  }, [projectId]);

  return {
    data,

    loading,

    error,

    refetch: fetchSettings,
  };
}
