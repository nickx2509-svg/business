"use client";

import { useEffect, useState } from "react";

import axios from "axios";

export type LiveEvent = {
  _id: string;

  type: string;

  title: string;

  subtitle: string;

  createdAt: string;

  eventType: string;

  user: {
    name: string;

    image: string;
  };
};

type Props = {
  selectedFilter: string;
};

export function useLiveOperations({ selectedFilter }: Props) {
  const [events, setEvents] = useState<LiveEvent[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchEvents() {
    try {
      setLoading(true);

      setError("");

      const res = await axios.get(
        `/api/reports/live-operations?filter=${selectedFilter}`,
      );

      setEvents(res.data.events || []);
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "Failed to fetch live operations",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchEvents();

    // AUTO REFRESH

    const interval = setInterval(() => {
      fetchEvents();
    }, 5000);

    return () => clearInterval(interval);
  }, [selectedFilter]);

  return {
    events,

    loading,

    error,

    refetch: fetchEvents,
  };
}
