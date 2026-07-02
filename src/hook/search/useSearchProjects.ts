"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useSearchProjects(query: string) {
  const [projects, setProjects] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    async function searchProjects() {
      try {
        // EMPTY QUERY
        if (!query.trim()) {
          setProjects([]);

          return;
        }

        setLoading(true);

        setError("");

        const res = await axios.get(`/api/projects/search?query=${query}`, {
          withCredentials: true,
        });

        setProjects(res.data.projects || []);
      } catch (error: any) {
        console.log(error);

        setError(error?.response?.data?.message || "Failed to search projects");
      } finally {
        setLoading(false);
      }
    }

    // SMALL DEBOUNCE
    const timer = setTimeout(() => {
      searchProjects();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return {
    projects,
    loading,
    error,
  };
}
