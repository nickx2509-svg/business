"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useTaskEvent(TaskId: string) {
  const [events, setEvents] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  async function fetchEvents() {
    try {
      const res = await axios.get(`/api/tasks/${TaskId}/events`);
      setEvents(res.data.events);
    } catch (error) {
      console.error("Error fetching task events:", error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (TaskId) fetchEvents();
  }, [TaskId]);

  return { events, loading };
}
