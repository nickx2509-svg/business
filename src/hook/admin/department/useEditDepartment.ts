// hook/admin/department/useEditDepartment.ts

import { useState } from "react";
import axios from "axios";

interface UpdateDepartmentPayload {
  name: string;
  description: string;
  headId: string;
  budget: number;
  status: string;
}

export function useEditDepartment() {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -----------------------------
  // GET Department + Head Options
  // -----------------------------
  async function getDepartment(departmentId: string) {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(
        `/api/admin/departments/${departmentId}/edit`,
      );

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Failed to load department.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------
  // PATCH Department
  // -----------------------------
  async function updateDepartment(
    departmentId: string,
    payload: UpdateDepartmentPayload,
  ) {
    setIsSaving(true);
    setError(null);

    try {
      const { data } = await axios.patch(
        `/api/admin/departments/${departmentId}/edit`,
        payload,
      );

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Failed to update department.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  async function getManagers() {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get("/api/admin/options/managers");

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Failed to load managers.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }
  return {
    getDepartment,
    getManagers,
    updateDepartment,
    loading,
    isSaving,
    error,
  };
}
