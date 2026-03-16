// hook/useCoach.ts
"use client";

import axios from "axios";
import { useEffect, useState } from "react";

export function useCoach() {
  const [tips, setTips] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    axios
      .get("/api/coach", { withCredentials: true })
      .then((res) => setTips(res.data.tips))
      .catch((err) =>
        setError(err?.response?.data?.message || "Failed to load tips"),
      )
      .finally(() => setLoading(false));
  }, []);

  return { tips, loading, error };
}
