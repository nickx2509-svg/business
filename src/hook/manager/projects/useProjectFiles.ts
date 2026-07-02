"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useProjectFiles(projectId: string) {
  const [stats, setStats] = useState<any>(null);

  const [files, setFiles] = useState<any[]>([]);

  const [links, setLinks] = useState<any[]>([]);

  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  const [loading, setLoading] = useState(true);

  async function fetchProjectFiles(search = "") {
    try {
      setLoading(true);

      const res = await axios.get(`/api/manager/project/${projectId}/files`, {
        params: {
          search,
        },
      });

      setStats(res.data.stats);

      setFiles(res.data.files);

      setLinks(res.data.links);

      setRecentActivity(res.data.recentActivity);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (projectId) {
      fetchProjectFiles();
    }
  }, [projectId]);

  return {
    stats,
    files,
    links,
    recentActivity,
    loading,
    refetch: fetchProjectFiles,
  };
}
