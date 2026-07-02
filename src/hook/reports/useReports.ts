"use client";

import { useEffect, useState } from "react";

import axios from "axios";

// ======================================================
// TYPES
// ======================================================

export interface ReportItem {
  id: string;

  title: string;

  description: string;

  type: string;

  health: string;

  progress: number;

  totalTasks: number;

  completed: number;

  blocked: number;

  overdue: number;

  activePeople: number;

  updatedAt: string;
}

type Filters = {
  type: string;

  status: string;

  time: string;

  search: string;
};

// ======================================================
// HOOK
// ======================================================

export function useReports(filters: Filters) {
  const [reports, setReports] = useState<ReportItem[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchReports() {
    try {
      setLoading(true);

      setError("");

      const params = new URLSearchParams({
        type: filters.type,

        status: filters.status,

        search: filters.search,
      });

      const res = await axios.get(`/api/reports?${params.toString()}`);

      setReports(res.data.reports || []);
    } catch (err: any) {
      console.log(err);

      setError(err?.response?.data?.message || "Failed to fetch reports");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchReports();
  }, [filters.type, filters.status, filters.search]);

  return {
    reports,

    loading,

    error,

    refetch: fetchReports,
  };
}
