"use client";

import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function useUpdateProjectSetting() {
  const [loading, setLoading] = useState(false);

  async function updateProject(projectId: string, data: any) {
    try {
      setLoading(true);

      const res = await axios.patch(
        `/api/manager/project/${projectId}/settings`,
        data,
      );

      toast.success(res.data.message);

      return true;
    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Failed to update project.",
      );

      return false;
    } finally {
      setLoading(false);
    }
  }

  return {
    loading,

    updateProject,
  };
}
