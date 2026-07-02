"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useTeamMembers(teamId: string) {
  const [members, setMembers] = useState<any[]>([]);

  const [totalMembers, setTotalMembers] = useState(0);

  const [loading, setLoading] = useState(true);

  async function getTeamMembers() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/all-team/${teamId}/members`);

      setMembers(res.data.members);

      setTotalMembers(res.data.totalMembers);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!teamId) return;

    getTeamMembers();
  }, [teamId]);

  return {
    loading,

    members,

    totalMembers,

    refresh: getTeamMembers,
  };
}
