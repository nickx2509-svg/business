
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useMe } from "../../../hook/auth/useAuth";
import { post } from "../../../lib/api/api-client";

export default function Workspaces() {
  const { me, loading } = useMe();

  const [openingId, setOpeningId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const autoOpened = useRef(false);

  const open = useCallback(
    async (companyId: string, slug: string) => {
      if (openingId) return;

      setOpeningId(companyId);
      setError(null);

      try {
        await post("/api/auth/workspace", { companyId });

        // Full navigation ensures the updated session cookie is used.
        window.location.assign(`/${slug}`);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to open this workspace. Please try again."
        );
        setOpeningId(null);
      }
    },
    [openingId]
  );

  // Automatically open the workspace when there is exactly one.
  useEffect(() => {
    if (loading || autoOpened.current) return;

    const workspaces = me?.workspaces ?? [];

    if (workspaces.length === 1) {
      autoOpened.current = true;

      const workspace = workspaces[0];
      void open(workspace.companyId, workspace.slug);
    }
  }, [loading, me?.workspaces, open]);

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-sm text-fg-muted">
        Loading your workspaces...
      </div>
    );
  }

  const workspaces = me?.workspaces ?? [];

  if (workspaces.length === 0) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
        <h1 className="font-display text-3xl text-fg">
          No workspace found
        </h1>
        <p className="mt-2 text-sm text-fg-secondary">
          Create a workspace to get started.
        </p>
        <button
          onClick={() => window.location.assign("/onboarding")}
          className="mt-6 w-full rounded-md bg-accent px-3 py-2.5 text-on-accent"
        >
          Create workspace
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center px-6">
      <h1 className="font-display text-3xl text-fg">
        Choose a workspace
      </h1>

      <p className="mt-2 text-sm text-fg-secondary">
        Select the company workspace you want to open.
      </p>

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      <ul className="mt-6 divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
        {workspaces.map((w) => (
          <li key={w.companyId}>
            <button
              type="button"
              disabled={!!openingId}
              onClick={() => open(w.companyId, w.slug)}
              className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors duration-100 hover:bg-hover disabled:opacity-60"
            >
              <span className="min-w-0 flex-1">
                <span className="block truncate text-base text-fg">
                  {w.name}
                </span>
                <span className="block text-xs text-fg-muted">
                  {w.role.toLowerCase()}
                </span>
              </span>

              <span className="text-xs text-fg-muted">
                {openingId === w.companyId ? "Opening..." : "Open →"}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
