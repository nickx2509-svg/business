"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type TaskEventData = {
  _id: string;
  type: string;
  message: string;
  createdAt: string;
  userId: { _id: string; name: string; email: string } | null;
  taskId: { _id: string; title: string } | null;
  meta?: Record<string, any>;
};

export function useTaskEvent(taskId: string) {
  const [events, setEvents] = useState<TaskEventData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchEvents() {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get(`/api/tasks/${taskId}/events`, {
        withCredentials: true,
      });
      setEvents(res.data.events);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load events");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (taskId) fetchEvents();
  }, [taskId]);

  return { events, loading, error, refetch: fetchEvents };
}
