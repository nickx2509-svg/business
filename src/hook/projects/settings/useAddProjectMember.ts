"use client";

import axios from "axios";

import { useState } from "react";

export function useAddProjectMember() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function connectMember(projectId: string, memberId: string) {
    try {
      setLoading(true);

      setError("");

      await axios.post(`/api/projects/${projectId}/member`, {
        memberId,
      });
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to add member");
    } finally {
      setLoading(false);
    }
  }

  return {
    connectMember,
    loading,
    error,
  };
}
