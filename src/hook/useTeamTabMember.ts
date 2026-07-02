"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useTeamTabMember(teamId: string) {
  const [data, setData] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchMembers() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/team-members-tab`);

      setData(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load members");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (teamId) {
      fetchMembers();
    }
  }, [teamId]);

  return {
    members: data?.members || [],

    stats: data?.stats || {},

    loading,

    error,

    refetch: fetchMembers,
  };
}
