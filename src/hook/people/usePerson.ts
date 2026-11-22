"use client";

import { useEffect, useState } from "react";
import { get, toFailure } from "../../lib/api/api-client";

export type PersonDetail = {
  id: string; name: string; email: string | null; image: string | null;
  role: "ADMIN" | "MANAGER" | "EMPLOYEE"; status: "ACTIVE" | "INACTIVE"; jobTitle: string;
  department: { id: string; name: string } | null; teams: { id: string; name: string }[];
  joinedAt: string | null; lastActiveAt: string | null; online: boolean;
  openTasks: number; overdueTasks: number; verified30: number;
};

/* Loads one person when an id is given, and ignores slow answers for a person you already left */
export function usePerson(id: string | null) {
  const [person, setPerson] = useState<PersonDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) { setPerson(null); return; }
    let stale = false;
    setLoading(true);
    setError(null);
    get<PersonDetail>(`/api/people/${id}`)
      .then((d) => !stale && setPerson(d))
      .catch((e) => !stale && setError(toFailure(e).message))
      .finally(() => !stale && setLoading(false));
    return () => { stale = true; };
  }, [id]);

  return { person, loading, error };
}