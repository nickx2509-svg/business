"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type Activity = {
  userName: string;
  taskTitle: string;
  teamName: string;
  status: string;
  createdAt: string;
};

type EmployeeRecentActivityData = {
  todayActivities: Activity[];
  weekActivities: Activity[];
  monthActivities: Activity[];
};

function useEmployeeRecentActivity() {
  const [data, setData] = useState<EmployeeRecentActivityData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const fetchActivities = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/employee-recent-activity");

      setData(res.data);

      setError(null);
    } catch (error) {
      console.error(error);

      setError("Failed to fetch activities");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchActivities,
  };
}

export default useEmployeeRecentActivity;
