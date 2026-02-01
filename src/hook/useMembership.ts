"use client";
import axios from "axios";
import { useEffect, useState } from "react";

export type Member = {
  _id: string;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
  status: "ACTIVE" | "INVITED";
  joinedAt: string;
  user: {
    _id: string;
    name: string;
    email: string;
    image?: string;
    status: "ACTIVE" | "DISABLE";
    createdAt: string;
  };
};
export function useMembership() {
  const [member, setMember] = useState<Member[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchMember = async () => {
      try {
        setLoading(true);
        const res = await axios.get("/api/membership");
        setMember(res.data.members || []);
      } catch (error: any) {
        setError(error?.response?.data?.error || "Failed to Loading Member");
      } finally {
        setLoading(false);
      }
    };
    fetchMember();
  }, []);
  return { member, loading, error };
}
