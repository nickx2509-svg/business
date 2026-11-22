"use client";

import { useCallback, useEffect, useState } from "react";

export interface EmployeeProjectOption {
  _id: string;
  name: string;
  owner: { name: string } | null;
  status: string;
  connected: boolean;
}

interface UseEmployeeProjectsResult {
  projects: EmployeeProjectOption[];
  loading: boolean;
  error: string | null;
  clearError: () => void;
  addProject: (
    projectId: string,
    assignedByUserId: string,
  ) => Promise<void>;
  removeProject: (
    projectId: string,
    assignedByUserId: string,
  ) => Promise<void>;
  refetch: () => void;
}

export function useEmployeeProjects(
  employeeId: string | null,
): UseEmployeeProjectsResult {
  const [projects, setProjects] = useState<EmployeeProjectOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!employeeId) {
      setProjects([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(
        `/api/employee/${employeeId}/project-options`,
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message || data.error || "Failed to load projects",
        );
      }

      setProjects(data.projects ?? data ?? []);

      console.log("Employee project options response:", data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load projects",
      );
    } finally {
      setLoading(false);
    }
  }, [employeeId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const addProject = useCallback(
    async (
      projectId: string,
      assignedByUserId: string,
    ): Promise<void> => {
      if (!employeeId) {
        throw new Error("Employee ID is missing.");
      }

      if (!assignedByUserId) {
        throw new Error("Assigning user ID is missing.");
      }

      setError(null);

      try {
        const response = await fetch(
          `/api/employee/${employeeId}/projects/${projectId}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              assignedByUserId,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              data.error ||
              "Failed to connect project",
          );
        }

        await fetchData();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to connect project";

        setError(message);
        throw new Error(message);
      }
    },
    [employeeId, fetchData],
  );

  const removeProject = useCallback(
    async (
      projectId: string,
      assignedByUserId: string,
    ): Promise<void> => {
      if (!employeeId) {
        throw new Error("Employee ID is missing.");
      }

      if (!assignedByUserId) {
        throw new Error("Assigning user ID is missing.");
      }

      setError(null);

      try {
        const response = await fetch(
          `/api/employee/${employeeId}/projects/${projectId}`,
          {
            method: "DELETE",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              assignedByUserId,
            }),
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ||
              data.error ||
              "Failed to remove from project",
          );
        }

        await fetchData();
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to remove from project";

        setError(message);
        throw new Error(message);
      }
    },
    [employeeId, fetchData],
  );

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    projects,
    loading,
    error,
    clearError,
    addProject,
    removeProject,
    refetch: fetchData,
  };
}