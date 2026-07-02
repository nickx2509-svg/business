"use client";

import axios from "axios";

import { useState } from "react";

export function useRemoveProjectTeam() {
  const [loading, setLoading] = useState(false);

  async function removeMember(
    projectId: string,

    teamId: string,
  ) {
    try {
      setLoading(true);

      await axios.delete(`/api/projects/${projectId}/member`, {
        data: {
          teamId,
        },
      });
    } finally {
      setLoading(false);
    }
  }

  return {
    removeMember,

    loading,
  };
}
