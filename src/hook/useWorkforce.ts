"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useWorkforce() {
  const [workforce, setWorkforce] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchWorkforce() {
    try {
      setLoading(true);

      const res = await axios.get("/api/company/workforce");

      setWorkforce(res.data.workforce);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWorkforce();
  }, []);

  return {
    workforce,
    loading,
    error,
    refetch: fetchWorkforce,
  };
}
