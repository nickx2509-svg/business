"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useTeamOverview(teamId: string) {
  const [team, setTeam] = useState<any>(null);

  const [activities, setActivities] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function getTeamOverview() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/all-team/${teamId}/overview`);

      setTeam(res.data.team);

      setActivities(res.data.activities);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!teamId) return;

    getTeamOverview();
  }, [teamId]);

  return {
    loading,

    team,

    activities,

    refresh: getTeamOverview,
  };
}
