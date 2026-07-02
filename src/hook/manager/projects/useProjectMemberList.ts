"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function useManagerMemberList(projectId: string) {
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchMembers = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);

      const res = await axios.get(
        `/api/manager/project/member-list?projectId=${projectId}`,
      );

      setMembers(res.data.members || []);
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to load members.");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers]);

  return {
    members,
    loading,
    refetch: fetchMembers,
  };
}
