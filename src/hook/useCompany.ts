"use client";
import axios from "axios";
import { useEffect, useState } from "react";

type Company = {
  _id: string;
  name: string;
  ownerId: string;
  plan: "FREE" | "PRO" | "ENTERPRISE";
  status: "TRIAL" | "ACTIVE" | "PAST_DUE" | "CANCELLED";
  maxUser: number;
  maxManager: number;
  createdAt?: string;
};

export function useCompany() {
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/company");
        setCompany(res.data);
      } catch (err: any) {
        const message = err?.response?.data?.error || "Failed to load company";
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchCompany();
  }, []);

  return { company, loading, error };
}
