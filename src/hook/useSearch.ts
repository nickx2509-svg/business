"use client";

import { useEffect, useState } from "react";

export type SearchResult = {
  id: string;
  type: "task" | "employee" | "team";
  title: string;
  subtitle: string;
  href: string;
};

export function useSearch(query: string) {
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);

        if (!res.ok) {
          throw new Error("Search failed");
        }

        const data = await res.json();

        setResults(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  return {
    results,
    loading,
    error,
  };
}
