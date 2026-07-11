"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useTeamGet() {
  const [teams, setTeams] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchTeams() {
    try {
      setLoading(true);

      const res = await axios.get("/api/manager/team");

      setTeams(res.data.teams);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load teams");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeams();
  }, []);

  return {
    teams,
    loading,
    error,
    fetchTeams,
  };
}
