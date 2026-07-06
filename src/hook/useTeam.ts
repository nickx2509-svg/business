"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useTeams() {
  const [teams, setTeams] = useState([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [managers, setManagers] = useState([]);
  const [role, setRole] = useState("");

  const [companyUsesDepartments, setCompanyUsesDepartments] = useState(false);

  const [department, setDepartment] = useState<any>(null);

  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchTeams() {
    try {
      setLoading(true);

      const res = await axios.get("/api/teams");

      setTeams(res.data.teams ?? []);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function createTeam(data: {
    name: string;
    description?: string;

    departmentId?: string;

    managerId?: string;

    memberIds?: string[];
  }) {
    try {
      const res = await axios.post("/api/teams", data);

      await fetchTeams();
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Create failed");

      throw err;
    }
  }
  async function fetchCreateTeamData() {
    try {
      const res = await axios.get("/api/teams/create-data");

      console.log(res.data);

      if (res.data.employees) {
        console.log("Setting employees:", res.data.employees);
        setEmployees(res.data.employees);
      }

      if (res.data.departments) {
        console.log("Setting departments:", res.data.departments);
        setDepartments(res.data.departments);
      }

      if (res.data.department) {
        console.log("Setting department:", res.data.department);
        setDepartment(res.data.department);
      }
      if (res.data.managers) {
        setManagers(res.data.managers);
      }
      setRole(res.data.role);
      setCompanyUsesDepartments(res.data.companyUsesDepartments);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Failed to load create data");
    }
  }
  async function approveTeam(teamId: string) {
    try {
      await axios.patch(`/api/teams/${teamId}/approve`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Approve failed");
    }
  }

  async function rejectTeam(teamId: string) {
    try {
      await axios.patch(`/api/teams/${teamId}/reject`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Reject failed");
    }
  }

  async function deleteTeam(teamId: string) {
    try {
      await axios.delete(`/api/teams/${teamId}`);

      await fetchTeams();
    } catch (err: any) {
      setError(err?.response?.data?.error || "Delete failed");
    }
  }

  useEffect(() => {
    fetchTeams();

    fetchCreateTeamData();
  }, []);

  return {
    teams,

    departments,

    department,

    employees,

    managers,

    loading,

    error,

    fetchTeams,

    fetchCreateTeamData,

    createTeam,

    approveTeam,

    rejectTeam,

    deleteTeam,
    role,

    companyUsesDepartments,
  };
}
