"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type TeamMemberData = {
  _id: string;
  userId: string;
  name: string;
  email: string;
  activeTasks: number;
  currentTask: string | null;
  isActive: boolean;
};

export type TeamData = {
  _id: string;
  name: string;
};

export function useTeam() {
  const [team, setTeam] = useState<TeamData | null>(null);
  const [members, setMembers] = useState<TeamMemberData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchTeam() {
    try {
      setLoading(true);
      setError(null);

      const teamRes = await axios.get("/api/teams", {
        withCredentials: true,
      });

      const myTeam = teamRes.data[0];

      if (!myTeam) {
        setError("No team found. Create a team first.");
        return;
      }

      setTeam({ _id: myTeam._id, name: myTeam.name });

      const membersRes = await axios.get(
        `/api/teams/${myTeam._id}/members`, // ← fixed here
        { withCredentials: true },
      );

      setMembers(membersRes.data);
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Failed to load team",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchTeam();
  }, []);

  return { team, members, loading, error, refetch: fetchTeam };
}
