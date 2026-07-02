"use client";

import { useEffect, useState } from "react";

import axios from "axios";

export function useReportDetails(reportId?: string) {
  const [report, setReport] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchDetails() {
    try {
      if (!reportId) return;

      setLoading(true);

      setError("");

      const res = await axios.get(`/api/reports/${reportId}`);

      setReport(res.data.report);
    } catch (err: any) {
      console.log(err);

      setError(err?.response?.data?.message || "Failed to fetch report");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDetails();
  }, [reportId]);

  return {
    report,

    loading,

    error,

    refetch: fetchDetails,
  };
}
