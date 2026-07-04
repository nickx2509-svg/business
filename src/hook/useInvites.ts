"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useInvites() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [invites, setInvites] = useState<any[]>([]);

  const [departments, setDepartments] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [companyUsesDepartments, setCompanyUsesDepartments] = useState(false);

  // SEND INVITE
  async function sendInvite({
    email,
    role,
    jobTitle,
    departmentId,
    teamId,
  }: {
    email: string;
    role: string;
    jobTitle: string;
    departmentId?: string | null;
    teamId?: string | null;
  }) {
    const res = await axios.post("/api/invite-link", {
      email,
      role,
      jobTitle,
      departmentId,
      teamId,
    });

    await fetchInvites();

    return res.data;
  }
  // FETCH INVITES

  async function fetchInvites() {
    try {
      const res = await axios.get("/api/invite-link");

      setInvites(res.data.invites || []);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch invites");
    }
  }

  async function fetchInviteCreateData() {
    try {
      const res = await axios.get("/api/invite-link/create-data");

      setDepartments(res.data.departments || []);
      setTeams(res.data.teams || []);
      setCompanyUsesDepartments(res.data.companyUsesDepartments ?? false);
    } catch (err: any) {
      setError(
        err?.response?.data?.error || "Failed to load invite create data",
      );
    }
  }

  useEffect(() => {
    fetchInvites();
    fetchInviteCreateData();
  }, []);

  return {
    sendInvite,

    fetchInvites,

    fetchInviteCreateData,

    invites,

    departments,

    teams,

    companyUsesDepartments,

    loading,

    error,
  };
}
