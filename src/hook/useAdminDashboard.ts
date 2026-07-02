"use client";
import axios from "axios";
import { useState, useEffect } from "react";

export type AdminDashboardData = {
  taskStatus: {
    queued: number;
    committed: number;
    inFocus: number;
    proofSubmitted: number;
    blocked: number;
  };
  taskInsight: {
    text: string;
    type: string;
  };
  pendingReview: {
    total: number;
  };
  teamPerformance: {
    totalTask: number;
    completedTasks: number;
    completionRate: number;
  };
  todayActivity: {
    createdToday: number;
    completedToday: number;
    focusStartedToday: number;
  };
};

export function useAdminDashboard() {
  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function fetchDashboard() {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/admin");

      setData(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboard();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDashboard,
  };
}
