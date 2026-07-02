"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useProjects() {
  const [projects, setProjects] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        setLoading(true);

        const res = await axios.get("/api/projects", {
          withCredentials: true,
        });

        setProjects(res.data.projects);
      } catch (err: any) {
        console.log(err);

        setError(err?.response?.data?.message || "Failed to fetch projects");
      } finally {
        setLoading(false);
      }
    }

    fetchProjects();
  }, []);

  return {
    projects,
    loading,
    error,
  };
}
