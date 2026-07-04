"use client";

import axios from "axios";
import { useEffect, useState } from "react";
export interface WorkforcePerson {
  // =========================
  // Identity
  // =========================
  id: string;
  employeeId: string;

  name: string;
  email: string;
  avatar?: string;

  // =========================
  // Organization
  // =========================
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";

  globalJobTitle: string;

  department: string;

  teams: WorkforceTeam[];

  managers: WorkforceManager[];

  projects: WorkforceProject[];

  // =========================
  // Employment
  // =========================
  joinedAt: string | Date;

  // =========================
  // Status
  // =========================
  status: "ACTIVE" | "BUSY" | "AWAY";

  executionHealth: "Healthy" | "Watch" | "Critical";

  // =========================
  // Activity
  // =========================
  lastActive: string | Date | null;

  currentTask: string;

  currentProject: string;

  focusToday: string;

  // =========================
  // Metrics
  // =========================
  workload: number;

  productivity: number;

  quality: number;

  totalTasks: number;

  completedTasks: number;

  pendingTasks: number;

  blockedTasks: number;

  pendingReview: number;
}

export interface WorkforceTeam {
  id: string;
  name: string;
}

export interface WorkforceManager {
  id: string;
  name: string;
}

export interface WorkforceProject {
  id: string;
  title: string;
}
export function useWorkforce() {
  const [workforce, setWorkforce] = useState<WorkforcePerson[]>([]);
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  async function fetchWorkforce() {
    try {
      setLoading(true);

      const res = await axios.get("/api/company/workforce");

      setWorkforce(res.data.workforce);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchWorkforce();
  }, []);

  return {
    workforce,
    loading,
    error,
    refetch: fetchWorkforce,
  };
}
