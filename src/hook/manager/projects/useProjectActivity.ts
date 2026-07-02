"use client";

import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "sonner";

export function useProjectActivity(projectId: string) {
  const [summary, setSummary] = useState<any>(null);

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  const [milestones, setMilestones] = useState<any[]>([]);

  const [riskEvents, setRiskEvents] = useState<any[]>([]);

  const [teamActivity, setTeamActivity] = useState<any[]>([]);

  const [highlights, setHighlights] = useState<any>(null);

  const [loading, setLoading] = useState(true);

  const fetchActivity = useCallback(async () => {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/activity`);

      setSummary(res.data.summary);

      setRecentActivity(res.data.recentActivity);

      setMilestones(res.data.milestones);

      setRiskEvents(res.data.riskEvents);

      setTeamActivity(res.data.teamActivity);

      setHighlights(res.data.highlights);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to load project activity",
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    if (projectId) {
      fetchActivity();
    }
  }, [fetchActivity, projectId]);

  return {
    summary,
    recentActivity,
    milestones,
    riskEvents,
    teamActivity,
    highlights,
    loading,
    refetch: fetchActivity,
  };
}
