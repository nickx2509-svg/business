"use client";

import { TaskPriority, TaskStatus } from "../model/task.model";
import axios from "axios";
import { useCallback, useEffect, useState } from "react";

export type Task = {
  id: string;
  title: string;
  description: string;

  projectName: string;
  teamName: string;
  departmentName: string;

  assignedBy: string;
  assignedTo: string;

  priority: TaskPriority;
  status: TaskStatus;

  dueLabel: string;
  expectedTime: string;
  progress: number;

  focusDuration: string;
  lastActivity: string;

  actionLabel: string;
};

type Params = {
  view?: "all" | "today";
  status?: string;
  priority?: string;
  assignedTo?: string;
};

type TaskResponse = {
  tasks: Task[];
  role: string;
};

export function useTask({
  view = "all",
  status,
  priority,
  assignedTo,
}: Params = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [role, setRole] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTask = useCallback(async () => {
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

      const { data } = await axios.get<TaskResponse>(
        `/api/tasks?${params.toString()}`,
        {
          withCredentials: true,
        },
      );

      setTasks(data.tasks);
      setRole(data.role);
    } catch (err: any) {
      setError(
        err?.response?.data?.error ??
          err?.response?.data?.message ??
          "Failed to load tasks",
      );
    } finally {
      setLoading(false);
    }
  }, [view, status, priority, assignedTo]);

  useEffect(() => {
    fetchTask();
  }, [fetchTask]);

  return {
    tasks,
    role,
    loading,
    error,
    refetch: fetchTask,
  };
}
