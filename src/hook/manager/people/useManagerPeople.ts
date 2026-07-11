import { useEffect, useState, useCallback } from "react";

export interface ManagerPerson {
  userId: string;
  name: string;
  email: string;
  avatar: string;

  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  jobTitle: string;

  department: string;
  teams: string[];

  projects: string[];
  currentProject: string | null;
  currentTask: string | null;

  status: "ACTIVE" | "INVITED";
  joinedAt: string;

  quality: number;
  productivity: number;
  workload: number;
  executionHealth: string;
  focusToday: string;

  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  blockedTasks: number;
  pendingReview: number;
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

      const res = await fetch(url, {
        cache: "no-store",
      });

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
