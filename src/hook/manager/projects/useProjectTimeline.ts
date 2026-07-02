"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function useProjectTimeline(projectId: string) {
  const [summary, setSummary] = useState<any>(null);

  const [timeline, setTimeline] = useState<any[]>([]);

  const [milestones, setMilestones] = useState<any[]>([]);

  const [delays, setDelays] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  const fetchTimeline = useCallback(async () => {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/timeline`);

      setSummary(res.data.summary);

      setTimeline(res.data.timeline);

      setMilestones(res.data.milestones);

      setDelays(res.data.delays);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to load timeline");
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchTimeline();
    }
  }, [fetchTimeline, projectId]);

  return {
    summary,
    timeline,
    milestones,
    delays,
    loading,
    refetch: fetchTimeline,
  };
}
