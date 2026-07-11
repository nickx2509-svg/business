"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export interface TeamSummary {
  id: string;
  name: string;
  description: string;
  department: string;
  manager: string;
  role: string;
  status: string;
  joinedDate: string;

  members: number;
  projects: number;
  progress: number;
  teamActiveTasks: number;

  myTasks: {
    total: number;
    completed: number;
    inProgress: number;
    overdue: number;
  };

  teammates: {
    name: string;
    role: string;
    status: string;
  }[];

  currentTask: string | null;

  budget: string | null;

  createdAt: string;
}

export function useTeams() {
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadTeams() {
      try {
        setLoading(true);

        const { data } = await axios.get("/api/employee/team");

        if (!cancelled) {
          setTeams(data.teams ?? []);
        }
      } catch (err) {
        if (!cancelled) {
          setTeams([]);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadTeams();

    return () => {
      cancelled = true;
    };
  }, []);

  return {
    teams,
    loading,
    hasTeams: teams.length > 0,
  };
}
