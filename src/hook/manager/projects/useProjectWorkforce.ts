"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useProjectWorkforce(projectId: string) {
  const [summary, setSummary] = useState<any>(null);

  const [teams, setTeams] = useState<any[]>([]);

  const [contributors, setContributors] = useState<any[]>([]);

  const [capacity, setCapacity] = useState<any>(null);

  const [insights, setInsights] = useState<string[]>([]);

  const [loading, setLoading] = useState(true);

  async function fetchWorkforce() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/teams`);

      setSummary(res.data.summary);

      setTeams(res.data.teams);

      setContributors(res.data.contributors);

      setCapacity(res.data.capacity);

      setInsights(res.data.insights);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchWorkforce();
    }
  }, [projectId]);

  return {
    summary,
    teams,
    contributors,
    capacity,
    insights,
    loading,
    refetch: fetchWorkforce,
  };
}
