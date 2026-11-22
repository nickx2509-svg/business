"use client";

import { useEffect, useState } from "react";
import { get, post, toFailure } from "../lib/api/api-client";

export type InviteInfo = { email: string; role: "MANAGER" | "EMPLOYEE"; jobTitle: string; companyName: string; inviterName: string; accountExists: boolean; expiresAt: string };
type State = { status: "loading" } | { status: "invalid" } | { status: "valid"; invite: InviteInfo };

export function useAcceptInvite(token: string | null) {
  const [state, setState] = useState<State>({ status: "loading" });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) { setState({ status: "invalid" }); return; }
    let off = false;
    get<InviteInfo>(`/api/accept-invite?token=${encodeURIComponent(token)}`)
      .then((d) => !off && setState({ status: "valid", invite: d }))
      .catch(() => !off && setState({ status: "invalid" }));
    return () => { off = true; };
  }, [token]);

  const accept = async (input: { name?: string; password: string }) => {
    if (submitting) return false;
    setSubmitting(true);
    setError(null);
    try {
      await post("/api/accept-invite", { token, ...input });
      return true;
    } catch (e) {
      setError(toFailure(e).message);
      setSubmitting(false);
      return false;
    }
  };
  return { state, accept, submitting, error };
}