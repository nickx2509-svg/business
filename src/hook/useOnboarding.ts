"use client";

import axios from "axios";
import { useState } from "react";

export function useOnboarding() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function createCompany(companyName: string) {
    try {
      setLoading(true);
      setError("");

      const res = await axios.post("/api/onboarding", {
        companyName,
      });

      return res.data;
    } catch (err: any) {
      setError(err.response?.data?.error || "Onboarding failed");
    } finally {
      setLoading(false);
    }
  }

  return {
    createCompany,
    loading,
    error,
  };
}
