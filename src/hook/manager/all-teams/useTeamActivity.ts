"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export interface TeamActivityItem {
  id: string;

  title: string;

  description: string;

  actor: string;

  type: string;

  createdAt: string;
}

interface TeamActivityResponse {
  today: number;

  thisWeek: number;

  criticalEvents: number;

  activities: TeamActivityItem[];
}

export function useTeamActivity(teamId: string) {
  const [loading, setLoading] = useState(true);

  const [data, setData] = useState<TeamActivityResponse | null>(null);

  async function fetchActivity() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/all-team/${teamId}/activity`);

      setData(res.data);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load team activity.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!teamId) return;

    fetchActivity();
  }, [teamId]);

  return {
    loading,

    data,

    refetch: fetchActivity,
  };
}
