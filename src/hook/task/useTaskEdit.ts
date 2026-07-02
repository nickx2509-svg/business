"use client";

import axios from "axios";
import { useState } from "react";

export function useTaskEdit() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  async function editTask(taskId: string, payload: any) {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.post(`/api/tasks/${taskId}/edit`, payload);

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to update task");

      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    editTask,
    loading,
    error,
  };
}
