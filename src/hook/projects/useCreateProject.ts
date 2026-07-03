"use client";

import axios from "axios";

import { useState } from "react";

export type CreateProjectPayload = {
  title: string;

  description?: string;

  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

  startDate?: string;

  endDate?: string;

  tags?: string[];

  departmentId?: string | null;

  teamIds?: string[];

  memberIds?: string[];

  ownerId?: string;
};

export function useCreateProject() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  async function createProject(payload: CreateProjectPayload) {
    try {
      setLoading(true);

      setError(null);

      const response = await axios.post("/api/projects", payload, {
        withCredentials: true,
      });

      return response.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to create project");

      throw err;
    } finally {
      setLoading(false);
    }
  }

  return {
    createProject,
    loading,
    error,
  };
}
