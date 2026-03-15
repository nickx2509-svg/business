// hook/useEmployees.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type EmployeeData = {
  _id: string;
  userId: string;
  name: string;
  email: string;
  role: string;
  teamName: string | null;
  activeTasks: number;
  isActive: boolean;
};

export function useEmployees() {
  const [employees, setEmployees] = useState<EmployeeData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchEmployees() {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("/api/admin/employees", {
        withCredentials: true,
      });
      setEmployees(res.data.employees);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEmployees();
  }, []);

  return { employees, loading, error, refetch: fetchEmployees };
}
