"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export interface TeamSettings {
  _id: string;

  name: string;

  description: string;

  status: string;

  active: boolean;

  createdAt: string;

  approvedAt: string;

  memberCount: number;

  projectCount: number;

  manager: {
    _id: string;

    name: string;

    email: string;

    image?: string;
  };

  permissions: {
    allowTaskCreation: boolean;

    allowFileUpload: boolean;

    allowMemberInvite: boolean;
  };
}

export function useTeamSettings(teamId: string) {
  const [loading, setLoading] = useState(true);

  const [team, setTeam] = useState<TeamSettings | null>(null);

  async function fetchSettings() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/all-team/${teamId}/settings`);

      setTeam(res.data.team);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load team settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!teamId) return;

    fetchSettings();
  }, [teamId]);

  return {
    loading,

    team,

    refetch: fetchSettings,
  };
}
