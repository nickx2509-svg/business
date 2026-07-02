"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useTeamUsers() {
  const [teams, setTeams] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchTeams() {
    try {
      setLoading(true);

      const res = await axios.get("/api/projects/team-list");

      setTeams(res.data.teams);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch teams");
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
    refetch: fetchTeams,
  };
}
