"use client";

import axios from "axios";
import { useEffect, useState } from "react";

type TaskData = {
  id: string;
  title: string;
  assignedBy: string;
  deadline: string;
  priority: string;
  status: string;
  actualMinutes?: number;
  expectedMinutes?: number;
};

type OverdueTaskData = TaskData & {
  overdueState: "OVERDUE_NOT_STARTED" | "OVERDUE_IN_PROGRESS";
};

type EmployeeDashboardData = {
  focusTask: TaskData | null;

  overdueTask: OverdueTaskData | null;

  pendingTasks: TaskData[];
};

function useEmployeeBigCard() {
  const [data, setData] = useState<EmployeeDashboardData | null>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/employee-bigcard");

      setData(res.data);

      setError(null);
    } catch (err) {
      console.error(err);

      setError("Failed to fetch employee dashboard");
    } finally {
      setLoading(false);
    }
  };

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

export default useEmployeeBigCard;
