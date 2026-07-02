"use client";

import axios from "axios";

import { useEffect, useState } from "react";

export function useAvailableTeamMembers(teamId: string) {
  const [employees, setEmployees] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  async function fetchEmployees() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/teams/${teamId}/available-members`);

      setEmployees(res.data);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (teamId) {
      fetchEmployees();
    }
  }, [teamId]);

  return {
    employees,

    loading,

    refetch: fetchEmployees,
  };
}
