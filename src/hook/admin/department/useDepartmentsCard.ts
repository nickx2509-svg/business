"use client";

import { useCallback, useEffect, useState } from "react";
import type { DepartmentListItem } from "@/types/department.types";

export function useAdminDepartments() {
  const [departments, setDepartments] = useState<DepartmentListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setIsLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/departments/admin", { cache: "no-store" });
        const data = await res.json();
if (!res.ok) throw new Error(data.error || "Failed to load departments");
        if (!res.ok) throw new Error(data.error || "Failed to load departments");
        if (!cancelled) setDepartments(data.departments);
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Something went wrong");
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const refetch = useCallback(() => setReloadKey((k) => k + 1), []);

  return { departments, isLoading, error, refetch };
}