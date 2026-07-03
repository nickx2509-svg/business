"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useProjectData() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [members, setMembers] = useState<any[]>([]);
  const [projectHeads, setProjectHeads] = useState<any[]>([]);

  const [role, setRole] = useState("");

  const [companyUsesDepartments, setCompanyUsesDepartments] = useState(false);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  async function fetchCreateProjectData() {
    try {
      setLoading(true);

      const res = await axios.get("/api/projects/create-data");

      if (res.data.departments) {
        setDepartments(res.data.departments);
      }

      if (res.data.teams) {
        setTeams(res.data.teams);
      }

      if (res.data.members) {
        setMembers(res.data.members);
      }

      if (res.data.projectHeads) {
        setProjectHeads(res.data.projectHeads);
      }

      setRole(res.data.role);

      setCompanyUsesDepartments(res.data.companyUsesDepartments);
    } catch (err: any) {
      setError(err?.response?.data?.error ?? "Failed to load project data");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCreateProjectData();
  }, []);

  return {
    departments,

    teams,

    members,

    projectHeads,

    role,

    companyUsesDepartments,

    loading,

    error,

    fetchCreateProjectData,
  };
}
