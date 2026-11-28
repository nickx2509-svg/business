"use client";
import { useEffect } from "react";
import { post } from "../../lib/api/api-client";

export default function Refresh() {
  useEffect(() => {
    const raw = new URLSearchParams(window.location.search).get("next") ?? "/";
    const next =
      raw.startsWith("/") &&
      !raw.startsWith("//") &&
      !raw.startsWith("/auth/refresh")
        ? raw
        : "/";

    post("/api/auth/token/refresh")
      .then(() => window.location.replace(next))
      .catch(() => window.location.replace("/auth/login"));
  }, []);

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-bg-subtle px-4">
      <div className="w-full max-w-sm rounded-xl border border-border bg-bg p-8 text-center shadow-sm">
        {/* Animated Spinner */}
        <div className="mx-auto mb-5 flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
          <svg
            className="h-5 w-5 animate-spin text-primary"
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
        </div>

        {/* Professional Enterprise Copy */}
        <h1 className="text-base font-semibold tracking-tight text-fg">
          Verifying workspace credentials
        </h1>
        <p className="mt-1.5 text-sm text-fg-muted">
          Securing your connection. You’ll be redirected automatically.
        </p>

        {/* Subtle Progress Bar */}
        <div className="mt-6 h-1 w-full overflow-hidden rounded-full bg-bg-muted">
          <div className="h-full w-1/2 animate-pulse rounded-full bg-primary" />
        </div>
      </div>

      {/* Security Footer */}
      <p className="mt-6 flex items-center gap-1.5 text-xs text-fg-muted">
        <svg
          className="h-3.5 w-3.5"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z"
          />
        </svg>
        End-to-end encrypted session
      </p>
    </div>
  );
}