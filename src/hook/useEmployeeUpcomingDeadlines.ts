"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type Deadline = {
  taskTitle: string;
  assignedBy: string;
  deadline: string;
  priority: string;
  status: string;
};

type EmployeeUpcomingDeadlineData = {
  deadlines: Deadline[];
};

function useEmployeeUpcomingDeadlines() {
  const [data, setData] = useState<EmployeeUpcomingDeadlineData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  async function fetchDeadlines() {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/employee-upcoming-deadlines");

      setData(res.data);

      setError(null);
    } catch (error) {
      console.error(error);

      setError("Failed to fetch upcoming deadlines");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDeadlines();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchDeadlines,
  };
}

export default useEmployeeUpcomingDeadlines;
