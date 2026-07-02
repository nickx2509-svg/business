"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useWorkforceOverview(userId: string | null) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchOverview() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/workforce/${userId}/overview`);

      setData(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (userId) {
      fetchOverview();
    }
  }, [userId]);

  return {
    data,
    loading,
    error,
    refetch: fetchOverview,
  };
}
