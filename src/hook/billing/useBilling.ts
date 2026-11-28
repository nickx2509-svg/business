"use client";

import { useCallback, useEffect, useState } from "react";
import { get, post, toFailure } from "../../lib/api/api-client";

export type Billing = {
  isAdmin: boolean; plan: string; interval: "monthly" | "yearly" | null; status: string | null; periodEnd: string | null; cancelAtPeriodEnd: boolean;
  seats: { used: number; max: number }; configured: boolean; currencies: { usd: boolean; inr: boolean }; amounts: Record<string, number | null>;
};

export function useBilling() {
  const [data, setData] = useState<Billing | null>(null);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(async () => { try { setData(await get<Billing>("/api/billing")); setError(null); } catch (e) { setError(toFailure(e).message); } }, []);
  useEffect(() => { load(); }, [load]);
  return { data, error, reload: load };
}

export const billingApi = {
  subscribe: (interval: "monthly" | "yearly", currency: "usd" | "inr") => post<{ clientSecret: string }>("/api/billing/subscribe", { interval, currency }),
  portal: (slug: string) => post<{ url: string }>(`/api/billing/portal?slug=${encodeURIComponent(slug)}`),
};