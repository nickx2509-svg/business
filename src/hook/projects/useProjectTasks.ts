"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useProjectTasks(projectId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);

        const res = await axios.get(`/api/projects/${projectId}/tasks`, {
          withCredentials: true,
        });

        setData(res.data);
      } catch (err: any) {
        console.log(err);

        setError(err?.response?.data?.message || "Failed to fetch tasks");
      } finally {
        setLoading(false);
      }
    }

    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  return {
    data,
    loading,
    error,
  };
}
