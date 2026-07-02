"use client";

import axios from "axios";
import { useState } from "react";

export function useSettings() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function fetchSettings() {
    try {
      setLoading(true);

      const res = await axios.get("/api/settings");

      return res.data.user;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  async function updateSettings(data: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }) {
    try {
      setLoading(true);

      const res = await axios.patch("/api/settings", data);

      return res.data;
    } catch (err: any) {
      setError(err?.response?.data?.message || "Failed");
    } finally {
      setLoading(false);
    }
  }

  return {
    fetchSettings,
    updateSettings,
    loading,
    error,
  };
}
