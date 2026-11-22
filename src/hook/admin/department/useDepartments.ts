"use client";

import { useEffect, useState, useCallback } from "react";
import axios from "axios";

// ==================================================================
// NORMALIZATION
//
// GET /api/departments now returns the FULL per-department payload
// (teams, managers, projects, task pipeline, budget object — built by
// lib/department-full.ts, shared with the detail route so the two can
// never drift apart in shape again).
//
// This normalize step is a second, independent safety net on top of
// that: it guarantees every field DepartmentList touches (dept.teams,
// dept.budget.total, dept.risks.length, etc.) is always the right type
// even if a future change to the API ever omits one — so the UI
// degrades to empty/zero instead of crashing with "cannot read
// properties of undefined".
//
// fetchDepartmentById() still exists and is useful for re-pulling a
// single department after an edit, without refetching the whole list.
// ==================================================================

function formatCurrency(n: number | null | undefined) {
  if (n === null || n === undefined) return "—";
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(n);
}

function normalizeDepartment(d: any) {
  return {
    id: d.id,
    name: d.name,
    description: d.description || "",
    icon: d.icon || "🏢", // not in schema yet — cosmetic default
    status: d.status,

    departmentHead: d.departmentHead || {
      id: "",
      name: "Unassigned",
      avatar: "",
      email: "",
      designation: "",
    },

    totalEmployees: d.totalEmployees ?? 0,
    totalManagers: d.totalManagers ?? 0,
    totalTeams: d.totalTeams ?? 0,
    totalProjects: d.totalProjects ?? 0,

    openPositions: d.openPositions ?? 0,
    newEmployeesThisMonth: d.newEmployeesThisMonth ?? 0,
    resignedEmployeesThisMonth: d.resignedEmployeesThisMonth ?? 0,

    totalTasks: d.totalTasks ?? 0,
    queuedTasks: d.queuedTasks ?? 0,
    committedTasks: d.committedTasks ?? 0,
    inFocusTasks: d.inFocusTasks ?? 0,
    pausedTasks: d.pausedTasks ?? 0,
    proofSubmittedTasks: d.proofSubmittedTasks ?? 0,
    blockedTasks: d.blockedTasks ?? 0,
    rejectedTasks: d.rejectedTasks ?? 0,
    verifiedTasks: d.verifiedTasks ?? 0,
    closedTasks: d.closedTasks ?? 0,

    productivity: d.productivity ?? 0,
    qualityScore: d.qualityScore ?? 0,
    completionRate: d.completionRate ?? 0,
    onTimeRate: d.onTimeRate ?? 0,
    utilization: d.utilization ?? 0,
    departmentHealth: d.departmentHealth ?? 0,

    // list endpoint sends a raw number (or null); detail endpoint may
    // eventually send the full object — support both.
    budget:
      d.budget && typeof d.budget === "object"
        ? d.budget
        : {
            total: formatCurrency(d.budget),
            spent: "—",
            remaining: "—",
            nextQuarter: "—",
          },

    // not backed by any model yet (see lib/department-stats.ts note) —
    // always empty until those features exist.
    goals: d.goals ?? [],
    technologies: d.technologies ?? [],
    risks: d.risks ?? [],
    aiInsights: d.aiInsights ?? [],
    announcements: d.announcements ?? [],
    recentActivity: d.recentActivity ?? [],

    // only present once fetchDepartmentById has hydrated this row
    teams: d.teams ?? [],
    managers: d.managers ?? [],
    projects: d.projects ?? [],

    createdAt: d.createdAt,
    updatedAt: d.updatedAt,

    // internal flag so the UI can tell "summary row" apart from
    // "fully hydrated with teams/managers/projects"
    _hydrated: Boolean(d.teams),
  };
}

export function useDepartments() {
  // =========================
  // STATE
  // =========================

  const [heads, setHeads] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);

  // separate loading flags — fetchHeads and fetchDepartments run in
  // parallel on mount, sharing one `loading` boolean caused it to flip
  // back to false the moment whichever request finished first, even
  // while the other was still in flight.
  const [loadingDepartments, setLoadingDepartments] = useState(false);
  const [loadingHeads, setLoadingHeads] = useState(false);
  const [mutating, setMutating] = useState(false);

  const [error, setError] = useState("");

  const loading = loadingDepartments || loadingHeads || mutating;

  // =========================
  // FETCH HEADS
  // =========================

  const fetchHeads = useCallback(async () => {
    try {
      setLoadingHeads(true);
      setError("");

      const res = await axios.get("/api/departments/heads");
      setHeads(res.data);
      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load department heads");
    } finally {
      setLoadingHeads(false);
    }
  }, []);

  // =========================
  // FETCH DEPARTMENTS (list — summary only)
  // =========================

  const fetchDepartments = useCallback(async () => {
    try {
      setLoadingDepartments(true);
      setError("");

      const res = await axios.get("/api/departments");
      const normalized = (res.data.departments || []).map(normalizeDepartment);

      setDepartments(normalized);
      return normalized;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load departments");
    } finally {
      setLoadingDepartments(false);
    }
  }, []);

  // =========================
  // FETCH ONE DEPARTMENT (detail — teams/managers/projects included)
  // Call this when a department card/drawer is opened, to upgrade
  // the summary row already in state with the full data.
  // =========================

  const fetchDepartmentById = useCallback(async (id: string) => {
    try {
      setMutating(true);
      setError("");

      const res = await axios.get(`/api/departments/${id}`);
      const full = normalizeDepartment(res.data.department);

      setDepartments((prev) =>
        prev.map((d) => (d.id === id ? full : d)),
      );

      return full;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load department");
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  // =========================
  // CREATE DEPARTMENT
  // =========================

const createDepartment = useCallback(
  async (data: {
    name: string;
    description?: string;
    headId?: string;
    status?: string;
    budget?: number | null;
    color?: string;
  }) => {
    try {
      setMutating(true);
      setError("");

      console.log("Creating department with data:", data);

      const res = await axios.post("/api/departments/admin", data);

      const created = normalizeDepartment(res.data.department);
      setDepartments((prev) => [created, ...prev]);

      return res.data.department;
    } catch (err: any) {
      console.error(
        "Create department failed:",
        err.response?.data || err.message
      );

      setError(
        err?.response?.data?.error || "Failed to create department"
      );

      throw err;
    } finally {
      setMutating(false);
    }
  },
  []
);
  // =========================
  // UPDATE DEPARTMENT
  // =========================

  const updateDepartment = useCallback(
    async (
      id: string,
      data: Partial<{
        name: string;
        description: string;
        headId: string | null;
        status: string;
        budget: number | null;
        color: string;
      }>,
    ) => {
      try {
        setMutating(true);
        setError("");

        const res = await axios.patch(`/api/departments/${id}`, data);

        // re-pull full detail so teams/managers/projects stay in sync
        // (e.g. changing the head affects manager listings)
        await fetchDepartmentById(id);

        return res.data.department;
      } catch (err: any) {
        setError(err?.response?.data?.error || "Failed to update department");
        throw err;
      } finally {
        setMutating(false);
      }
    },
    [fetchDepartmentById],
  );

  // =========================
  // ARCHIVE / DELETE DEPARTMENT
  // =========================

  const archiveDepartment = useCallback(async (id: string) => {
    try {
      setMutating(true);
      setError("");

      const res = await axios.delete(`/api/departments/${id}`);

      setDepartments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status: "ARCHIVED" } : d)),
      );

      return res.data.department;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to archive department");
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  const deleteDepartmentPermanently = useCallback(async (id: string) => {
    try {
      setMutating(true);
      setError("");

      await axios.delete(`/api/departments/${id}?hard=true`);
      setDepartments((prev) => prev.filter((d) => d.id !== id));
    } catch (err: any) {
      setError(
        err?.response?.data?.error || "Failed to permanently delete department",
      );
      throw err;
    } finally {
      setMutating(false);
    }
  }, []);

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    fetchHeads();
    fetchDepartments();
  }, [fetchHeads, fetchDepartments]);

  return {
    heads,
    departments,

    loading,
    loadingDepartments,
    loadingHeads,
    mutating,
    error,

    fetchHeads,
    fetchDepartments,
    fetchDepartmentById,
    createDepartment,
    updateDepartment,
    archiveDepartment,
    deleteDepartmentPermanently,
  };
}