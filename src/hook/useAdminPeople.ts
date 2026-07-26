"use client";

import axios from "axios";
import { useCallback, useEffect, useState } from "react";
import { Person } from "../components/Admin/People-admin/PeopleRow";

export function useAdminPeople() {
  const [people, setPeople] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPeople = useCallback(async () => {
    try {
      setLoading(true);
      setError("");
      const res = await axios.get("/api/company/workforce");
      setPeople(res.data.people ?? []);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load people");
      setPeople([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPeople();
  }, [fetchPeople]);

  return {
    people,
    loading,
    error,
    refetch: fetchPeople,
  };
}
