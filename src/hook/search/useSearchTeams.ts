"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useSearchTeams(query: string) {
  const [teams, setTeams] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    async function searchTeams() {
      try {
        if (!query.trim()) {
          setTeams([]);

          return;
        }

        setLoading(true);

        setError("");

        const res = await axios.get(`/api/teams/search?query=${query}`, {
          withCredentials: true,
        });

        setTeams(res.data.teams || []);
      } catch (error: any) {
        console.log(error);

        setError(error?.response?.data?.message || "Failed to search teams");
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      searchTeams();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return {
    teams,
    loading,
    error,
  };
}
