// hook/useReports.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type ReportTask = {
  _id: string;
  title: string;
  status: string;
  priority: string;
  assignedTo: string;
  createdBy: string;
  deadline: string;
  createdAt: string;
  proofRequired: string;
};

export function useReports() {
  const [tasks, setTasks] = useState<ReportTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/reports", { withCredentials: true })
      .then((res) => setTasks(res.data.tasks))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load report"),
      )
      .finally(() => setLoading(false));
  }, []);

  return { tasks, loading, error };
}
