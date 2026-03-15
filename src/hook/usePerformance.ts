// hook/usePerformance.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type WeekDay = {
  day: string;
  count: number;
};

export type MemberStat = {
  userId: string;
  name: string;
  role?: string;
  score: number;
  total: number;
  verified: number;
  rejected: number;
  overdue: number;
  onTimeRate: number;
};

export type PerformanceData = {
  role: string;
  score?: number;
  streak?: number;
  weekly?: WeekDay[];
  companyScore?: number;
  breakdown: {
    total?: number;
    verified?: number;
    rejected?: number;
    overdue?: number;
    onTimeRate?: number;
    totalVerified?: number;
    totalOverdue?: number;
    totalMembers?: number;
  };
  team?: {
    avgScore: number;
    members: MemberStat[];
  };
  members?: MemberStat[];
  topPerformer?: MemberStat;
};

export function usePerformance() {
  const [data, setData] = useState<PerformanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/performance", { withCredentials: true })
      .then((res) => setData(res.data))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load performance"),
      )
      .finally(() => setLoading(false));
  }, []);

  return { data, loading, error };
}
