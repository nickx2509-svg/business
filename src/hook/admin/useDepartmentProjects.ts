// hooks/admin/useDepartmentProjects.ts
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import axios from "axios";

export interface DepartmentProject {
  _id: string;
  name: string;
  description?: string;
  managerId?: {
    _id: string;
    name?: string;
    email?: string;
  } | null;
  memberIds?: string[];
  memberCount?: number;
  budget?: string | number;
  status?: "Planning" | "Active" | "Completed";
  departmentId?: string | null;
  assigned?: boolean;
}

interface ProjectsResponse {
  success?: boolean;
  projects?: DepartmentProject[];
  data?: DepartmentProject[];
  message?: string;
}

interface ProjectResponse {
  success?: boolean;
  project?: DepartmentProject;
  data?: DepartmentProject;
  message?: string;
}

interface UseDepartmentProjectsReturn {
  allProjects: DepartmentProject[];
  connectedProjects: DepartmentProject[];
  availableProjects: DepartmentProject[];

  loading: boolean;
  saving: boolean;
  error: string | null;

  connectProject: (projectId: string) => Promise<DepartmentProject | null>;
  disconnectProject: (projectId: string) => Promise<DepartmentProject | null>;
  refresh: () => Promise<void>;
  clearError: () => void;
}

function getProjectsFromResponse(
  responseData: ProjectsResponse | DepartmentProject[],
): DepartmentProject[] {
  if (Array.isArray(responseData)) return responseData;
  if (Array.isArray(responseData.projects)) return responseData.projects;
  if (Array.isArray(responseData.data)) return responseData.data;
  return [];
}

function getProjectFromResponse(
  responseData: ProjectResponse | DepartmentProject,
): DepartmentProject {
  if ("project" in responseData && responseData.project) return responseData.project;
  if ("data" in responseData && responseData.data) return responseData.data;
  return responseData as DepartmentProject;
}

export function useDepartmentProjects(
  departmentId?: string | null,
): UseDepartmentProjectsReturn {
  const [allProjects, setAllProjects] = useState<DepartmentProject[]>([]);
  const [connectedProjects, setConnectedProjects] = useState<DepartmentProject[]>([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProjects = useCallback(async () => {
    if (!departmentId) {
      setAllProjects([]);
      setConnectedProjects([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const [allProjectsResponse, connectedProjectsResponse] = await Promise.all([
        axios.get<ProjectsResponse | DepartmentProject[]>("/api/admin/project"),
        axios.get<ProjectsResponse | DepartmentProject[]>(
          `/api/admin/departments/${departmentId}/project`,
        ),
      ]);

      setAllProjects(getProjectsFromResponse(allProjectsResponse.data));
      setConnectedProjects(getProjectsFromResponse(connectedProjectsResponse.data));
    } catch (err) {
      if (axios.isAxiosError<{ message?: string }>(err)) {
        setError(err.response?.data?.message || "Failed to load department projects. Please try again.");
      } else {
        setError("Failed to load department projects. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }, [departmentId]);

  useEffect(() => {
    void fetchProjects();
  }, [fetchProjects]);

  /**
   * Same rule as teams: a project already attached to a different
   * department is excluded from "available" since Project.departmentId
   * is singular.
   */
  const availableProjects = useMemo(() => {
    const connectedIds = new Set(connectedProjects.map((p) => String(p._id)));

    return allProjects.filter((project) => {
      const projectId = String(project._id);
      const isAlreadyConnected = connectedIds.has(projectId);
      const isAssignedElsewhere =
        Boolean(project.departmentId) && String(project.departmentId) !== String(departmentId);
      return !isAlreadyConnected && !isAssignedElsewhere;
    });
  }, [allProjects, connectedProjects, departmentId]);

  const connectProject = useCallback(
    async (projectId: string): Promise<DepartmentProject | null> => {
      if (!departmentId) {
        setError("A department must be selected.");
        return null;
      }
      if (!projectId) {
        setError("A project must be selected.");
        return null;
      }

      try {
        setSaving(true);
        setError(null);

        const response = await axios.post<ProjectResponse | DepartmentProject>(
          `/api/admin/departments/${departmentId}/project/${projectId}`,
        );

        const connectedProject = getProjectFromResponse(response.data);
        const updatedProject: DepartmentProject = { ...connectedProject, departmentId, assigned: true };

        setAllProjects((prev) =>
          prev.map((p) => (String(p._id) === String(projectId) ? updatedProject : p)),
        );

        setConnectedProjects((prev) => {
          const alreadyConnected = prev.some((p) => String(p._id) === String(projectId));
          if (alreadyConnected) {
            return prev.map((p) => (String(p._id) === String(projectId) ? updatedProject : p));
          }
          return [...prev, updatedProject];
        });

        return updatedProject;
      } catch (err) {
        if (axios.isAxiosError<{ message?: string }>(err)) {
          setError(err.response?.data?.message || "Failed to connect project. Please try again.");
        } else {
          setError("Failed to connect project. Please try again.");
        }
        return null;
      } finally {
        setSaving(false);
      }
    },
    [departmentId],
  );

  const disconnectProject = useCallback(
    async (projectId: string): Promise<DepartmentProject | null> => {
      if (!departmentId) {
        setError("A department must be selected.");
        return null;
      }
      if (!projectId) {
        setError("A project must be selected.");
        return null;
      }

      try {
        setSaving(true);
        setError(null);

        const response = await axios.delete<ProjectResponse | DepartmentProject>(
          `/api/admin/departments/${departmentId}/project/${projectId}`,
        );

        const disconnectedProject = getProjectFromResponse(response.data);
        const updatedProject: DepartmentProject = { ...disconnectedProject, departmentId: null, assigned: false };

        setConnectedProjects((prev) => prev.filter((p) => String(p._id) !== String(projectId)));
        setAllProjects((prev) =>
          prev.map((p) => (String(p._id) === String(projectId) ? updatedProject : p)),
        );

        return updatedProject;
      } catch (err) {
        if (axios.isAxiosError<{ message?: string }>(err)) {
          setError(err.response?.data?.message || "Failed to disconnect project. Please try again.");
        } else {
          setError("Failed to disconnect project. Please try again.");
        }
        return null;
      } finally {
        setSaving(false);
      }
    },
    [departmentId],
  );

  const refresh = useCallback(async () => {
    await fetchProjects();
  }, [fetchProjects]);

  const clearError = useCallback(() => setError(null), []);

  return {
    allProjects,
    connectedProjects,
    availableProjects,
    loading,
    saving,
    error,
    connectProject,
    disconnectProject,
    refresh,
    clearError,
  };
}

export default useDepartmentProjects;