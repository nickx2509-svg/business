"use client";

import axios from "axios";
import { useState } from "react";

export function useAcceptInvite() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function acceptInvite(token: string, name: string, password: string) {
    try {
      setLoading(true);
      setError("");

      const res = await axios.post("/api/accept-invite", {
        token,
        name,
        password,
      });

      return res.data;
    } catch (err: any) {
      setError(err.response?.data?.error || "Accept failed");
    } finally {
      setLoading(false);
    }
  }

  return {
    acceptInvite,
    loading,
    error,
  };
}
