"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useWorkforceTasks(userId: string | null) {
  const [tasks, setTasks] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchTasks() {
    try {
      if (!userId) return;

      setLoading(true);

      const res = await axios.get(`/api/workforce/${userId}/tasks`);

      setTasks(res.data.tasks || []);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [userId]);

  return {
    tasks,
    loading,
    error,
    refetch: fetchTasks,
  };
}
