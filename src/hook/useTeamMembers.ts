"use client";

import axios from "axios";
import { useState } from "react";

export function useTeamMembers(teamId: string) {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchMembers() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/members`);

      setMembers(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }
  async function addMember(userId: string, jobTitle: string) {
    try {
      await axios.post(`/api/teams/${teamId}/members`, {
        userId,
        jobTitle,
      });

      await fetchMembers();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    }
  }

  async function removeMember(userId: string) {
    try {
      await axios.delete(`/api/teams/${teamId}/members/${userId}`);

      await fetchMembers();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    }
  }

  return {
    members,
    loading,
    error,
    fetchMembers,
    addMember,
    removeMember,
  };
}
