// hook/useActivity.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type ActivityEvent = {
  _id: string;
  type: string;
  message: string;
  createdAt: string;
  userId: { _id: string; name: string; email: string } | null;
  taskId: { _id: string; title: string } | null;
  meta?: Record<string, any>;
};

export function useActivity() {
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/activity", { withCredentials: true })
      .then((res) => setEvents(res.data.events))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load activity"),
      )
      .finally(() => setLoading(false));
  }, []);

  return { events, loading, error };
}
