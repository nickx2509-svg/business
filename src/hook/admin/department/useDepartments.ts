"use client";

import { useEffect, useState } from "react";
import axios from "axios";

export function useDepartments() {
  // =========================
  // STATE
  // =========================

  const [heads, setHeads] = useState<any[]>([]);

  const [departments, setDepartments] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  // =========================
  // FETCH HEADS
  // =========================

  async function fetchHeads() {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get("/api/departments/heads");

      setHeads(res.data);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load department heads");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // FETCH DEPARTMENTS
  // =========================

  async function fetchDepartments() {
    try {
      setLoading(true);
      setError("");

      const res = await axios.get("/api/departments");

      setDepartments(res.data.departments);

      console.log("========== DEPARTMENTS ==========");
      console.log(res.data.departments);

      return res.data.departments;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load departments");
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // CREATE DEPARTMENT
  // =========================

  async function createDepartment(data: {
    name: string;
    description?: string;
    headId?: string;
    status?: string;
    budget?: number | null;
  }) {
    try {
      setLoading(true);
      setError("");

      const res = await axios.post("/api/departments", data);

      console.log("========== CREATED ==========");
      console.log(res.data.department);

      await fetchDepartments();

      return res.data.department;
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to create department");

      throw err;
    } finally {
      setLoading(false);
    }
  }

  // =========================
  // INITIAL LOAD
  // =========================

  useEffect(() => {
    fetchHeads();
    fetchDepartments();
  }, []);

  return {
    heads,

    departments,

    loading,

    error,

    fetchHeads,

    fetchDepartments,

    createDepartment,
  };
}
