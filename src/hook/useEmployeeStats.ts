"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type EmployeeStatsData = {
  assignedTasks: number;
  completedThisWeek: number;
  overdueTasks: number;
  focusHours: number;
};

function useEmployeeStats() {
  const [data, setData] = useState<EmployeeStatsData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/employee-stats");

      setData(res.data);

      setError(null);
    } catch (error) {
      console.error(error);

      setError("Failed to fetch employee stats");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchStats,
  };
}

export default useEmployeeStats;
