"use client";
import { useEffect, useState } from "react";
import axios from "axios";

type Me = {
  _id: string;
  name: string;
  email: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  status: "ACTIVE" | "DISABLED";
  companyId?: string;
  image?: string;
  createdAt?: string;
};

export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchMe = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/me");

        // ✅ FIX
        setMe(res.data);
      } catch (err: any) {
        setError(err?.response?.data?.error || "Failed to load user");
      } finally {
        setLoading(false);
      }
    };

    fetchMe();
  }, []);

  return { me, loading, error };
}
