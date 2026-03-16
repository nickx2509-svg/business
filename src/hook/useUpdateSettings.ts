// hook/useUpdateSettings.ts
"use client";

import axios from "axios";
import { useState } from "react";

export function useUpdateSettings() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function update(payload: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }) {
    try {
      setLoading(true);
      setError(null);
      setSuccess(false);

      await axios.patch("/api/settings", payload, {
        withCredentials: true,
      });

      setSuccess(true);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  }

  return { update, loading, error, success };
}
