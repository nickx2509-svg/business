// src/app/auth/refresh/page.tsx  (the proxy sends people here when only the 15-minute token expired)
"use client";
import { useEffect } from "react";
import { post } from "../../../lib/api/api-client";

export default function Refresh() {
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("next") ?? "/";
    const next = raw.startsWith("/") && !raw.startsWith("//") ? raw : "/"; // never an outside address
    post("/api/auth/token/refresh").then(() => window.location.replace(next)).catch(() => window.location.replace("/auth/login"));
  }, []);
  return <div className="flex min-h-dvh items-center justify-center text-sm text-fg-muted">Restoring your session…</div>;
}