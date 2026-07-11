"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export interface ProjectMember {
  name: string;
  role: string;
}

export interface ProjectTeam {
  name: string;
}

export interface ProjectManager {
  id: string;
  name: string;
}

export interface MyWork {
  totalTasks: number;
  completedTasks: number;
  activeTasks: number;
  overdueTasks: number;
}

export interface CurrentFocusTask {
  title: string;
}

export interface EmployeeProject {
  id: string;

  myRole: string;

  title: string;

  description: string;

  status: string;

  priority: string;

  progress: number;

  deadline: string | null;

  team: ProjectTeam[];

  manager: ProjectManager;

  myWork: MyWork;

  currentFocusTask: CurrentFocusTask | null;

  members: ProjectMember[];

  updatedAt: string;

  createdAt: string;
}

interface UseProjectsReturn {
  projects: EmployeeProject[];
  loading: boolean;
  error: string | null;
  refetch: () => Promise<void>;
}

export function useProjects(): UseProjectsReturn {
  const [projects, setProjects] = useState<EmployeeProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    try {
      setLoading(true);
      setError(null);

      const { data } = await axios.get("/api/employee/project");

      setProjects(data.projects ?? []);
    } catch (err: any) {
      console.error(err);

      setProjects([]);

      setError(
        err?.response?.data?.error ?? "Failed to load employee projects",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, []);

  return {
    projects,
    loading,
    error,
    refetch: loadProjects,
  };
}
