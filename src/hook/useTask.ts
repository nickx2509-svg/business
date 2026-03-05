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
  assignedToUserId?: string | null;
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

export function useTask(view: "all" | "today") {
  const [task, setTask] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchTask() {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.get(`/api/tasks?view=${view}`, {
        withCredentials: true,
      });
      setTask(res.data.tasks);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load task");
    } finally {
      setLoading(false);
    }
  }
  useEffect(() => {
    fetchTask();
  }, [view]);
  return { task, loading, error, refetch: fetchTask };
}
