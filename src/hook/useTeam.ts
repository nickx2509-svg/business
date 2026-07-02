"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useTeams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchTeams() {
    try {
      setLoading(true);

      const res = await axios.get("/api/teams");

      setTeams(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function createTeam(data: { name: string; description?: string }) {
    try {
      const res = await axios.post("/api/teams", data);

      await fetchTeams();

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Create failed");
    }
  }
  async function approveTeam(teamId: string) {
    try {
      await axios.patch(`/api/teams/${teamId}/approve`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Approve failed");
    }
  }

  async function rejectTeam(teamId: string) {
    try {
      await axios.patch(`/api/teams/${teamId}/reject`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Reject failed");
    }
  }

  async function deleteTeam(teamId: string) {
    try {
      await axios.delete(`/api/teams/${teamId}`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Delete failed");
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
    createTeam,

    approveTeam,
    rejectTeam,
    deleteTeam,
  };
}
