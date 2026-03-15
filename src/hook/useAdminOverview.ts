// hook/useAdminOverview.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type TeamHealthData = {
  _id: string;
  name: string;
  managerName: string;
  memberCount: number;
  activeTasks: number;
  pendingProofs: number;
};

export function useAdminOverview() {
  const [teams, setTeams] = useState<TeamHealthData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetch() {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("/api/admin/overview", {
        withCredentials: true,
      });
      setTeams(res.data.teams);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to load overview",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetch();
  }, []);

  return { teams, loading, error, refetch: fetch };
}
