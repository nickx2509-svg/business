// hook/admin/project/useEditProject.ts

import { useState } from "react";
import axios from "axios";

interface UpdateProjectPayload {
  title: string;
  description: string;
  ownerId: string;
  departmentId: string;
  priority: string;
  status: string;
  budget: number;
  startDate: string | null;
  endDate: string | null;
}

export function useEditProject() {
  const [loading, setLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // -----------------------------------
  // GET Project + Owner + Departments
  // -----------------------------------
  async function getProject(projectId: string) {
    setLoading(true);
    setError(null);

    try {
      const { data } = await axios.get(`/api/admin/projects/${projectId}/edit`);

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Failed to load project.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setLoading(false);
    }
  }

  // -----------------------------------
  // PATCH Project
  // -----------------------------------
  async function updateProject(
    projectId: string,
    payload: UpdateProjectPayload,
  ) {
    setIsSaving(true);
    setError(null);

    try {
      const { data } = await axios.patch(
        `/api/admin/projects/${projectId}/edit`,
        payload,
      );

      return data;
    } catch (err) {
      if (axios.isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
            err.response?.data?.error ||
            err.message ||
            "Failed to update project.",
        );
      } else {
        setError("Something went wrong.");
      }

      throw err;
    } finally {
      setIsSaving(false);
    }
  }

  return {
    getProject,
    updateProject,
    loading,
    isSaving,
    error,
  };
}
