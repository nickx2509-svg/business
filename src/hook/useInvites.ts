"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useInvites() {
  const [loading, setLoading] = useState(false);

  const [error, setError] = useState("");

  const [invites, setInvites] = useState<any[]>([]);

  // SEND INVITE

  async function sendInvite(email: string, role: string, jobTitle: string) {
    console.log({
      email,
      role,
      jobTitle,
    });
    const res = await axios.post("/api/invite-link", {
      email,
      role,
      jobTitle,
    });

    await fetchInvites();

    return res.data;
  }
  // FETCH INVITES

  async function fetchInvites() {
    try {
      const res = await axios.get("/api/invite-link");

      setInvites(res.data.invites || []);
    } catch (err: any) {
      setError(err.response?.data?.error || "Failed to fetch invites");
    }
  }

  useEffect(() => {
    fetchInvites();
  }, []);

  return {
    sendInvite,
    fetchInvites,

    invites,

    loading,
    error,
  };
}
