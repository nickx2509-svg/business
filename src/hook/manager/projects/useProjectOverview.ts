"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function useProjectOverview(projectId: string) {
  const [overview, setOverview] = useState<any>(null);

  const [metrics, setMetrics] = useState<any>(null);

  const [information, setInformation] = useState<any>(null);

  const [timeline, setTimeline] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const fetchOverview = useCallback(async () => {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/overview`);

      setOverview(res.data.overview);

      setMetrics(res.data.metrics);

      setInformation(res.data.information);

      setTimeline(res.data.timeline);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load project overview",
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchOverview();
    }
  }, [projectId, fetchOverview]);

  return {
    overview,
    metrics,
    information,
    timeline,
    loading,
    refetch: fetchOverview,
  };
}
