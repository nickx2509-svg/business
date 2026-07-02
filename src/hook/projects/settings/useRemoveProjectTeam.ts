"use client";

import axios from "axios";

import { useState } from "react";

export function useRemoveProjectTeam() {
  const [loading, setLoading] = useState(false);

  async function removeTeam(
    projectId: string,

    teamId: string,
  ) {
    try {
      setLoading(true);

      await axios.delete(`/api/projects/${projectId}/connect-team`, {
        data: {
          teamId,
        },
      });
    } finally {
      setLoading(false);
    }
  }

  return {
    removeTeam,

    loading,
  };
}
