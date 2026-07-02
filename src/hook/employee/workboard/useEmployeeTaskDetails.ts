"use client";

import { useEffect, useState } from "react";

export function useEmployeeTaskDetails(taskId?: string) {
  const [task, setTask] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!taskId) return;

    async function fetchTask() {
      try {
        setLoading(true);

        setError("");

        const res = await fetch(`/api/employee/tasks/${taskId}`);

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.message);
        }

        setTask(data.task);
      } catch (err: any) {
        setError(err.message || "Failed to load task");
      } finally {
        setLoading(false);
      }
    }

    fetchTask();
  }, [taskId]);

  return {
    task,

    loading,

    error,
  };
}
