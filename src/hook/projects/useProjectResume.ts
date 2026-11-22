"use client";

import axios from "axios";
import { useState } from "react";

interface ResumeProjectResponse {
  success: boolean;
  message: string;
  project: any;
}

export function useProjectResume() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function resumeProject(
    projectId: string,
  ): Promise<ResumeProjectResponse | null> {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.patch(
        `/api/projects/${projectId}/resume`,
        {},
        {
          withCredentials: true,
        },
      );

      return res.data;
    } catch (err: any) {
      console.error("RESUME PROJECT ERROR:", err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to resume project.";

      setError(message);

      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    resumeProject,
    loading,
    error,
  };
}