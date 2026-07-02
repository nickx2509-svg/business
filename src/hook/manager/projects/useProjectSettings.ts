"use client";

import { useCallback, useEffect, useState } from "react";

import axios from "axios";

export function useProjectSettings(projectId: string) {
  const [project, setProject] = useState<any>(null);

  const [loading, setLoading] = useState(false);

  const fetchProject = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/settings`);

      setProject(res.data.project);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchProject();
  }, [fetchProject]);

  return {
    project,

    loading,

    refetch: fetchProject,
  };
}
