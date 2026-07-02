"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useSearchUsers(query: string) {
  const [users, setUsers] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  useEffect(() => {
    async function searchUsers() {
      try {
        if (!query.trim()) {
          setUsers([]);

          return;
        }

        setLoading(true);

        setError("");

        const res = await axios.get(`/api/users/search?query=${query}`, {
          withCredentials: true,
        });

        setUsers(res.data.users || []);
      } catch (error: any) {
        console.log(error);

        setError(error?.response?.data?.message || "Failed to search users");
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      searchUsers();
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return {
    users,
    loading,
    error,
  };
}
