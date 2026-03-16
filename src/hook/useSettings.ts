// hook/useSettings.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export type SettingsUser = {
  name: string;
  email: string;
  createdAt: string;
};

export function useSettings() {
  const [user, setUser] = useState<SettingsUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/settings", { withCredentials: true })
      .then((res) => setUser(res.data.user))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load settings"),
      )
      .finally(() => setLoading(false));
  }, []);

  return { user, loading, error };
}
