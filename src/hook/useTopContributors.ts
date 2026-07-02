"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type TopContributorsData = {
  employeeTasks: any[];
  employeeFocus: any[];
  employeeImproved: any[];

  teamTasks: any[];
  teamCompletion: any[];
};

export function useTopContributors() {
  const [data, setData] = useState<TopContributorsData | null>(null);
  const [loading, setLoading] = useState(false);

  async function fetchLeaderboard() {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/top-contributors");

      setData(res.data);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  return {
    data,
    loading,
    refetch: fetchLeaderboard,
  };
}
