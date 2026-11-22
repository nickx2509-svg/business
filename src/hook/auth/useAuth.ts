"use client";

import { useCallback, useEffect, useState } from "react";
import { get, post, toFailure, type AuthFailure } from "../../lib/api/api-client";

export type EmailCheck =
  | { next: "register"; email: string }
  | { next: "login"; email: string; methods: { password: boolean; otp: boolean; google: boolean } };
export type SessionResult = { next: string; user: { id: string; name: string; email: string } } | { needsVerification: true; email: string };

export function useAuthApi() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AuthFailure | null>(null);

  const run = useCallback(async <T,>(fn: () => Promise<T>): Promise<T | null> => {
    setLoading(true);
    setError(null);
    try {
      return await fn();
    } catch (e) {
      setError(toFailure(e));
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    loading, error, clearError: () => setError(null),
    checkEmail: (email: string) => run(() => post<EmailCheck>("/api/auth/email/check", { email })),
register: (v: { name: string; email: string; password: string }) =>
  run(() => post<{ email: string }>("/api/auth/register", v)),    login: (email: string, password: string) => run(() => post<SessionResult>("/api/auth/login", { email, password })),
    sendOtp: (email: string, purpose: "LOGIN" | "VERIFY_EMAIL") => run(() => post<{ sent: true }>("/api/auth/otp/send", { email, purpose })),
    verifyOtp: (email: string, code: string, purpose: "LOGIN" | "VERIFY_EMAIL") => run(() => post<SessionResult>("/api/auth/otp/verify", { email, code, purpose })),
    forgot: (email: string) => run(() => post<{ sent: true }>("/api/auth/password/forgot", { email })),
    reset: (email: string, code: string, password: string) => run(() => post<{ reset: true }>("/api/auth/password/reset", { email, code, password })),
    logout: () => run(() => post("/api/auth/logout")),
  };
}

/* Replaces next-auth's useSession for reading the role */
export type Me = { user: { id: string; name: string; email: string }; companyId: string | null; role: "ADMIN" | "MANAGER" | "EMPLOYEE" | null; workspaces: { companyId: string; slug: string; name: string; role: string }[] };
export function useMe() {
  const [me, setMe] = useState<Me | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    get<Me>("/api/auth/me").then(setMe).catch(() => setMe(null)).finally(() => setLoading(false));
  }, []);
  return { me, role: me?.role ?? null, loading };
}