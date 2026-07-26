"use client";

import { useEffect, useState, useCallback } from "react";

export interface TeamAssignment {
  team: string;
  role: string;
}

export interface ProjectAssignment {
  project: string;
  status: string;
}

export interface ManagerPerson {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  employeeId: string;
  role: string;
  globalJobTitle: string;
  department: string;
  status: string;
  executionHealth: string;

  recentActivity: string[];
  teamAssignments: TeamAssignment[];
  projectAssignments: ProjectAssignment[];

  productivity: number;
  quality: number;
  workload: number;

  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  blockedTasks: number;
  pendingReviews: number;
  pendingApprovals: number;

  focusToday: string;
  focusWeek: string;

  currentTask: string | null;
  currentProject: string | null;

  lastActive: string;
  joinedAt: string;
}

interface UseManagerPeopleReturn {
  people: ManagerPerson[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useManagerPeople(teamId?: string): UseManagerPeopleReturn {
  const [people, setPeople] = useState<ManagerPerson[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPeople = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const url = teamId
        ? `/api/manager/people?teamId=${teamId}`
        : "/api/manager/people";

      const res = await fetch(url, { cache: "no-store" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to load people");
      }

      setPeople(data.people || []);
    } catch (err: any) {
      setError(err.message);
      setPeople([]);
    } finally {
      setLoading(false);
    }
  }, [teamId]);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  return {
    people,
    loading,
    error,
    refetch: fetchPeople,
  };
}
