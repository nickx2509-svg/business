"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerProjects() {
  const [projects, setProjects] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchProjects() {
    try {
      setLoading(true);

      const res = await axios.get("/api/manager/project");

      setProjects(res.data.projects || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchProjects();
  }, []);

  return {
    projects,
    loading,
    error,
    fetchProjects,
  };
}
