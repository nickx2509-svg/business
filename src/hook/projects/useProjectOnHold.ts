"use client";

import { useState } from "react";

type PutProjectOnHoldResponse = {
  success?: boolean;
  message?: string;
  project?: any;
  error?: string;
};

export function useProjectOnHold() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function putProjectOnHold(
    projectId: string,
    reason = "Project put on hold by administrator",
  ): Promise<PutProjectOnHoldResponse | null> {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(`/api/projects/${projectId}/onhold`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reason,
        }),
      });

      const data: PutProjectOnHoldResponse = await response.json();

      if (!response.ok) {
        const message =
          data.message ||
          data.error ||
          "Failed to put project on hold";

        setError(message);
        console.error("Put project on hold failed:", data);

        return null;
      }

      return data;
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong while putting the project on hold";

      setError(message);
      console.error("Put project on hold request failed:", err);

      return null;
    } finally {
      setLoading(false);
    }
  }

  return {
    putProjectOnHold,
    loading,
    error,
  };
}