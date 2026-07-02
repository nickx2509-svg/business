"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useCompanyUsers() {
  const [users, setUsers] = useState([]);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchUsers() {
    try {
      setLoading(true);

      setError("");

      const res = await axios.get("/api/projects/user-list");

      setUsers(res.data.users);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchUsers();
  }, []);

  return {
    users,
    loading,
    error,
    refetch: fetchUsers,
  };
}
