"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerTasks(
  statusFilter: string,
  priorityFilter: string,
  unitFilter: string,
  peopleFilter: string,
  search: string,
) {
  const [tasks, setTasks] = useState([]);
  const [people, setPeople] = useState([]);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function loadTasks() {
    try {
      setLoading(true);

      const params = new URLSearchParams();

      if (search) {
        params.append("search", search);
      }

      if (statusFilter !== "All Status") {
        params.append("status", statusFilter);
      }

      if (priorityFilter !== "All Priority") {
        params.append("priority", priorityFilter);
      }

      if (unitFilter !== "All Units") {
        params.append("unit", unitFilter);
      }

      if (peopleFilter !== "My Team") {
        params.append("person", peopleFilter);
      }

      const res = await axios.get(`/api/manager/tasks?${params.toString()}`);

      setTasks(res.data.tasks || []);
      setPeople(res.data.filters?.people || []);
      setUnits(res.data.filters?.units || []);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed to load tasks");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTasks();
  }, [statusFilter, priorityFilter, unitFilter, peopleFilter, search]);

  return {
    tasks,
    people,
    units,
    loading,
    error,
  };
}
