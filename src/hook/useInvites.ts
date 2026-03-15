// hook/useInvites.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type InviteData = {
  _id: string;
  email: string;
  role: string;
  status: "PENDING" | "ACCEPTED" | "EXPIRED";
  expiresAt: string;
  createdAt: string;
};

export function useInvites() {
  const [invites, setInvites] = useState<InviteData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function fetchInvites() {
    try {
      setLoading(true);
      setError(null);
      const res = await axios.get("/api/invite-link", {
        withCredentials: true,
      });
      setInvites(res.data.invites);
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to load invites");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvites();
  }, []);

  return { invites, loading, error, refetch: fetchInvites };
}
