"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerProjectTasks(projectId: string) {
  const [summary, setSummary] = useState<any>(null);

  const [managerAttention, setManagerAttention] = useState<any>(null);

  const [tasks, setTasks] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function fetchTasks() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/tasks`);

      setSummary(res.data.summary);

      setManagerAttention(res.data.managerAttention);

      setTasks(res.data.tasks);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchTasks();
    }
  }, [projectId]);

  return {
    summary,
    managerAttention,
    tasks,
    loading,
    refetch: fetchTasks,
  };
}
