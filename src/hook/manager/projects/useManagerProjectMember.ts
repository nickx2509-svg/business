"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useManagerProjectMember(projectId: string) {
  const [members, setMembers] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function fetchMembers() {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/members`);

      setMembers(res.data.members);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchMembers();
    }
  }, [projectId]);

  return {
    members,
    loading,
    refetch: fetchMembers,
  };
}
