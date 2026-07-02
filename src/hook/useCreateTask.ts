"use client";

import axios from "axios";
import { useState } from "react";

// ======================================
// TYPES
// ======================================

export type TaskPriority = "LOW" | "MEDIUM" | "HIGH" | "URGENT";

export type TaskType = "PERSONAL" | "TEAM" | "PROJECT";

export type CreateTaskPayload = {
  // MAIN
  title: string;

  description?: string;

  // TASK SYSTEM
  taskType: TaskType;

  // ASSIGNMENT
  assignedToUserId?: string;

  assignedToTeamId?: string;

  // PROJECT
  projectId?: string;

  // TASK SETTINGS
  deadline?: string;

  priority: TaskPriority;

  proofRequired: boolean;

  expectedMinutes?: number;
};

// ======================================
// HOOK
// ======================================

export function useCreateTask() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [success, setSuccess] = useState(false);

  // ======================================
  // CREATE TASK
  // ======================================

  async function createTask(payload: CreateTaskPayload) {
    try {
      setLoading(true);

      setError(null);

      setSuccess(false);

      const res = await axios.post("/api/tasks", payload, {
        withCredentials: true,
      });

      setSuccess(true);

      return res.data;
    } catch (err: any) {
      console.log("FULL ERROR", err);
      console.log("RESPONSE DATA", err.response?.data);

      setError(err?.response?.data?.message || "Failed to create task");

      throw err;
    } finally {
      setLoading(false);
    }
  }

  // ======================================
  // RETURN
  // ======================================

  return {
    createTask,

    loading,

    error,

    success,
  };
}
