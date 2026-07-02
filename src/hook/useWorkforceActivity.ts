"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useWorkforceActivity(userId: string | null) {
  const [activity, setActivity] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchActivity() {
    try {
      if (!userId) return;

      setLoading(true);

      const res = await axios.get(`/api/workforce/${userId}/activity`);

      setActivity(res.data.activity || []);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch activity");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchActivity();
  }, [userId]);

  return {
    activity,
    loading,
    error,
    refetch: fetchActivity,
  };
}
