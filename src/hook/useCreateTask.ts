// hook/useCreateTask.ts
"use client";

import axios from "axios";
import { useState } from "react";

export type CreateTaskPayload = {
  title: string;
  description?: string;
  assignedToUserId?: string;
  deadline?: string;
  priority: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  proofRequired: boolean;
  expectedMinutes?: number;
};

export function useCreateTask() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function createTask(payload: CreateTaskPayload, onSuccess: () => void) {
    try {
      setLoading(true);
      setError(null);

      await axios.post("/api/tasks", payload, {
        withCredentials: true,
      });

      onSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create task");
    } finally {
      setLoading(false);
    }
  }

  return { createTask, loading, error };
}
