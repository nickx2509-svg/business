"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useTeamTasks(teamId: string) {
  const [summary, setSummary] = useState<any>(null);

  const [tasks, setTasks] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function getTeamTasks() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/all-team/${teamId}/tasks`);

      setSummary(res.data.summary);

      setTasks(res.data.tasks);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!teamId) return;

    getTeamTasks();
  }, [teamId]);

  return {
    loading,

    summary,

    tasks,

    refresh: getTeamTasks,
  };
}
