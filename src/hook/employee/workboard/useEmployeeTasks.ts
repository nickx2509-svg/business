"use client";

import { useEffect, useState } from "react";

export function useEmployeeTasks(
  status?: string,
  priority?: string,
  search?: string,
) {
  const [tasks, setTasks] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [role, setRole] = useState("");

  async function fetchTasks() {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (status) {
        params.append("status", status);
      }

      if (priority) {
        params.append("priority", priority);
      }

      if (search) {
        params.append("search", search);
      }

      const res = await fetch(`/api/employee/tasks?${params.toString()}`);

      const data = await res.json();

      if (!data.success) {
        throw new Error(data.message);
      }

      setTasks(data.tasks);
      setRole(data.role);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, [status, priority, search]);

  return {
    tasks,
    role,
    loading,
    error,
    refetch: fetchTasks,
  };
}
