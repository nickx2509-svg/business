"use client";

import { useEffect, useState } from "react";

export function useEmployeeTaskActivity(taskId?: string) {
  const [activity, setActivity] = useState<any[]>([]);

  const [stats, setStats] = useState<any>(null);

  const [today, setToday] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    if (!taskId) return;

    async function fetchActivity() {
      try {
        setLoading(true);

        setError("");

        const res = await fetch(`/api/employee/tasks/${taskId}/activity`);

        const data = await res.json();

        if (!data.success) {
          throw new Error(data.message);
        }

        setActivity(data.activity);

        setStats(data.stats);

        setToday(data.today);
      } catch (err: any) {
        setError(err.message || "Failed to load activity");
      } finally {
        setLoading(false);
      }
    }

    fetchActivity();
  }, [taskId]);

  return {
    activity,

    stats,

    today,

    loading,

    error,
  };
}
