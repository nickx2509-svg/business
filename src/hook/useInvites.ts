"use client";

import { useCallback, useEffect, useState } from "react";
import { del, get, post, toFailure } from "../lib/api/api-client";

export const errorMessage = (err: unknown, fallback = "Something went wrong") => toFailure(err).message || fallback;

export type InviteRow = {
  id: string; email: string; role: "MANAGER" | "EMPLOYEE"; status: "PENDING" | "EXPIRED"; jobTitle: string;
  teamId: string | null; teamName: string | null; departmentName: string | null; invitedByName: string;
  createdAt: string; expiresAt: string;
};
export type CreateData = {
  canInviteManagers: boolean;
  teams: { id: string; name: string; departmentId: string | null }[];
  departments: { id: string; name: string }[];
  seats: { used: number; max: number; managersUsed: number; maxManagers: number };
};
export type SendPayload = { emails: string[]; role: "EMPLOYEE" | "MANAGER"; jobTitle?: string; departmentId?: string | null; teamId?: string | null };
export type SendResult = { created: { id: string; email: string; link: string }[]; skipped: { email: string; reason: string }[] };

/* enabled=false for employees, so they never call these routes */
export function useInvites(enabled = true) {
  const [invites, setInvites] = useState<InviteRow[]>([]);
  const [data, setData] = useState<CreateData | null>(null);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!enabled) return;
    setError(null);
    try {
      const [a, b] = await Promise.all([get<{ invites: InviteRow[] }>("/api/invite-link"), get<CreateData>("/api/invite-link/create-data")]);
      setInvites(a.invites ?? []);
      setData(b);
    } catch (e) {
      setError(toFailure(e).message);
    } finally {
      setLoading(false);
    }
  }, [enabled]);

  useEffect(() => { refresh(); }, [refresh]);

  /* These throw on failure. The caller shows errorMessage(err). */
  const sendInvites = async (p: SendPayload) => {
    const r = await post<SendResult>("/api/invite-link", p);
    await refresh();
    return r;
  };
  const revoke = async (id: string) => { await del(`/api/invite-link/${id}`); await refresh(); };
  const resend = async (id: string) => {
    const r = await post<{ link: string }>(`/api/invite-link/${id}/resend`);
    await refresh();
    return r.link;
  };

  return { invites, data, loading, error, refresh, sendInvites, revoke, resend };
}