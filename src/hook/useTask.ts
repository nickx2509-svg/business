"use client";

import { TaskPriority, TaskProofI, TaskStatus } from "@/model/task.model";
import axios from "axios";
import { useEffect, useState } from "react";

export type Task = {
  _id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignedToUserId?: {
    _id: string;
    name: string;
  } | null;
  createdByUserId: string;
  deadline?: string | null;
  committedAt?: string | null;
  startedAt?: string | null;
  endedAt?: string | null;
  expectedMinutes?: number;
  actualMinutes?: number;
  proofRequired?: boolean;
  isArchived?: boolean;
  createdAt?: string;
  updatedAt?: string;
  proofs: TaskProofI[];
};

type Params = {
  view?: "all" | "today";
  status?: string;
  priority?: string;
  assignedTo?: string;
};

export function useTask({
  view = "all",
  status,
  priority,
  assignedTo,
}: Params) {
  const [task, setTask] = useState<Task[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  async function fetchTask() {
    try {
      setLoading(true);

      setError(null);

      const params = new URLSearchParams();

      params.append("view", view);

      if (status) {
        params.append("status", status);
      }

      if (priority) {
        params.append("priority", priority);
      }

      if (assignedTo) {
        params.append("assignedTo", assignedTo);
      }

      const res = await axios.get(`/api/tasks?${params.toString()}`, {
        withCredentials: true,
      });

      setTask(res.data.tasks);
      setRole(res.data.role);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load task");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTask();
  }, [view, status, priority, assignedTo]);

  return {
    task,
    role,
    loading,
    error,
    refetch: fetchTask,
  };
}
