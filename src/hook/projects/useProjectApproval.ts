"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useProjectApproval() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchPendingProjects() {
    try {
      setLoading(true);

      const { data } = await axios.get("/api/projects/pending");

      console.log(data.projects);

      setProjects(data.projects || []);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }

  async function approveProject(projectId: string) {
    await axios.patch(`/api/projects/${projectId}/approve`);

    fetchPendingProjects();
  }

  async function rejectProject(projectId: string) {
    await axios.patch(`/api/projects/${projectId}/reject`);

    fetchPendingProjects();
  }

  useEffect(() => {
    fetchPendingProjects();
  }, []);

  return {
    projects,
    loading,

    refetch: fetchPendingProjects,

    approveProject,

    rejectProject,
  };
}
