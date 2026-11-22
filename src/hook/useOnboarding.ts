"use client";

import { useState } from "react";
import { post, toFailure } from "../lib/api/api-client";

export function useOnboarding() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [errorCode, setErrorCode] = useState<string | null>(null);

  async function createCompany(companyName: string, slug?: string): Promise<{ slug: string } | null> {
    if (loading) return null;
    setLoading(true);
    setError(null);
    setErrorCode(null);
    try {
      const r = await post<{ slug: string }>("/api/onboarding", { companyName, ...(slug ? { slug } : {}) });
      return { slug: r.slug }; // stay "loading" until the page redirects
    } catch (e) {
      const f = toFailure(e);
      setError(f.message);
      setErrorCode(f.code);
      setLoading(false);
      return null;
    }
  }

  return { createCompany, loading, error, errorCode };
}