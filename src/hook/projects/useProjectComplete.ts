"use client";

import axios from "axios";
import { useState } from "react";

interface CompleteProjectResponse {
  success: boolean;
  message: string;
  project: any;
}

export function useProjectComplete() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function completeProject(
    projectId: string,
    comment?: string,
  ): Promise<CompleteProjectResponse | null> {
    try {
      setLoading(true);
      setError(null);

      const res = await axios.patch(
        `/api/projects/${projectId}/complete`,
        {
          comment: comment?.trim() || "",
        },
        {
          withCredentials: true,
        },
      );

      return res.data;
    } catch (err: any) {
      console.error("COMPLETE PROJECT ERROR:", err);

      const message =
        err?.response?.data?.message ||
        err?.response?.data?.error ||
        "Failed to complete project.";

      setError(message);

      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    completeProject,
    loading,
    error,
  };
}