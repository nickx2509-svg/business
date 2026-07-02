"use client";
import axios from "axios";
import { useEffect, useState } from "react";

type EmployeeDeadline = {
  taskTitle: string;
  employeeName: string;
  deadline: string;
  priority: string;
  status: string;
};

type TeamDeadline = {
  taskTitle: string;
  teamName: string;
  deadline: string;
  priority: string;
  status: string;
};

type UpcomingDeadlineData = {
  employeeDeadlines: EmployeeDeadline[];
  teamDeadlines: TeamDeadline[];
};

const useUpcomingDeadlines = () => {
  const [data, setData] = useState<UpcomingDeadlineData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchUpcomingDeadlines() {
    try {
      setLoading(true);

      const res = await axios.get("/api/dashboard/upcoming-deadlines");

      setData(res.data);

      setError(null);
    } catch (error) {
      setError("Failed to fetch deadlines");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUpcomingDeadlines();
  }, []);

  return {
    data,
    loading,
    error,
    fetchUpcomingDeadlines,
  };
};

export default useUpcomingDeadlines;
