"use client";

import { useState } from "react";
import { Check, Loader2, X } from "lucide-react";
import { useOnboarding } from "../../hook/useOnboarding";
import { useSlugCheck } from "../../hook/useSlugCheck";
import { slugify, SLUG_MAX } from"../../lib/slugRules"
import { APP_DOMAIN } from "../../lib/appDomain"
import WorkspacePreview from "./WorkspacePreview";

const MAX_LEN = 60;
const MIN_LEN = 2;

// Where to go after creating the workspace.
// When you move pages to /[workspace]/..., change this to `/${slug}`.
const homeFor = (slug: string) => `/${slug}`;

// Keep only what a slug may contain while the user types
const cleanTyping = (value: string) =>
  value
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .slice(0, SLUG_MAX);

export default function OnboardingForm() {
  const { createCompany, loading, error, errorCode } = useOnboarding();

  const [companyName, setCompanyName] = useState("");
  const [customSlug, setCustomSlug] = useState<string | null>(null); // null = automatic
  const [fieldError, setFieldError] = useState<string | null>(null);

  // The address: what the user typed, or one made from the company name
  const slug = customSlug ?? slugify(companyName);
  const check = useSlugCheck(slug);

  // Create is blocked while the address is unusable.
  // An empty address is fine: the server generates one.
  const slugBlocked =
    slug !== "" && ["checking", "invalid", "taken", "error"].includes(check.status);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || slugBlocked) return;

    const name = companyName.trim();
    if (name.length < MIN_LEN) {
      setFieldError(`Enter at least ${MIN_LEN} characters.`);
      return;
    }

    const result = await createCompany(name, slug || undefined);
    if (result) {
      // Full page load so the fresh session cookie is used
      window.location.assign(homeFor(result.slug));
    }
  };

  // Status line under the address field
  const renderStatus = () => {
    if (!slug) {
      return companyName.trim() ? (
        <p className="mt-1.5 text-sm text-fg-muted">
          We will create an address for you, or type your own.
        </p>
      ) : null;
    }

    switch (check.status) {
      case "checking":
        return (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-fg-muted" aria-live="polite">
            <Loader2 size={14} className="animate-spin" /> Checking…
          </p>
        );
      case "available":
        return (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-success" aria-live="polite">
            <Check size={14} strokeWidth={2} /> Available
          </p>
        );
      case "taken":
        return (
          <div className="mt-1.5 text-sm" aria-live="polite">
            <p className="flex items-center gap-1.5 text-danger">
              <X size={14} strokeWidth={2} /> {check.message}
            </p>
            {check.suggestion && (
              <button
                type="button"
                onClick={() => setCustomSlug(check.suggestion!)}
                className="mt-1 text-fg-secondary underline underline-offset-2 hover:text-fg"
              >
                Use {check.suggestion}
              </button>
            )}
          </div>
        );
      case "invalid":
      case "error":
        return (
          <p className="mt-1.5 flex items-center gap-1.5 text-sm text-danger" aria-live="polite">
            <X size={14} strokeWidth={2} /> {check.message}
          </p>
        );
      default:
        return null;
    }
  };

  const slugBorder =
    slug && (check.status === "taken" || check.status === "invalid" || check.status === "error")
      ? "border-danger"
      : "border-line-strong";

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* LEFT: form */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12">
      <div className="flex items-center gap-2.5">
  <img src="/Logo.svg" alt="" className="h-7 w-auto" />
  <span className="text-sm font-semibold tracking-wide text-fg">Argus</span>
</div>

        <form onSubmit={handleSubmit} noValidate className="w-full max-w-sm">
          <ol className="mb-6 flex items-center gap-2 text-xs text-fg-muted" aria-label="Progress">
  <li className="flex items-center gap-1.5"><span className="flex h-4 w-4 items-center justify-center rounded-full bg-fg text-app"><Check size={10} strokeWidth={3} /></span> Account</li>
  <li className="h-px w-6 bg-line-strong" aria-hidden="true" />
  <li className="flex items-center gap-1.5 text-fg"><span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#257DE0] text-[10px] text-[#257DE0]">2</span> Workspace</li>
</ol>
          <h1 className="font-display text-3xl text-fg">Set up your workspace</h1>
          <p className="mt-2 mb-7 text-sm text-fg-secondary">
            This is the name your team will see. You will be the admin and can invite
            people next.
          </p>

          {/* Company name */}
          <label htmlFor="companyName" className="mb-1.5 block text-sm font-medium text-fg">
            Company name
          </label>
          <input
            id="companyName"
            value={companyName}
            maxLength={MAX_LEN}
            autoFocus
            autoComplete="organization"
            disabled={loading}
            aria-invalid={!!fieldError}
            aria-describedby={fieldError ? "companyName-error" : undefined}
            onChange={(e) => {
              setCompanyName(e.target.value);
              setFieldError(null);
            }}
            placeholder="e.g. Acme Facilities"
className={`w-full rounded-md border bg-surface px-3 py-2.5 text-base text-fg outline-none placeholder:text-fg-disabled focus:border-[#257DE0] focus:ring-1 focus:ring-[#257DE0] disabled:opacity-60 ${fieldError ? "border-danger" : "border-line-strong"}`}
          />
          {fieldError && (
            <p id="companyName-error" role="alert" className="mt-1.5 text-sm text-danger">
              {fieldError}
            </p>
          )}

          {/* Workspace address */}
          <label htmlFor="slug" className="mt-5 mb-1.5 block text-sm font-medium text-fg">
            Workspace address
          </label>
          <div
            className={`flex items-center overflow-hidden rounded-md border bg-surface focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-accent ${slugBorder}`}
          >
            <span className="shrink-0 select-none border-r border-line bg-inset px-3 py-2 text-base text-fg-muted">
              {APP_DOMAIN}/
            </span>
            <input
              id="slug"
              value={slug}
              disabled={loading}
              spellCheck={false}
              autoCapitalize="none"
              autoCorrect="off"
              aria-invalid={check.status === "taken" || check.status === "invalid"}
              onChange={(e) => {
                const cleaned = cleanTyping(e.target.value);
                // Empty field = go back to automatic
                setCustomSlug(cleaned === "" ? null : cleaned);
              }}
              placeholder="your-company"
              className="min-w-0 flex-1 bg-transparent px-3 py-2 text-base text-fg outline-none placeholder:text-fg-disabled disabled:opacity-60"
            />
          </div>
          {renderStatus()}

          {error && (
            <p role="alert" className="mt-4 text-sm text-danger">
              {error}
              {errorCode === "TAKEN" && " Pick another address above."}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || slugBlocked}
            className="mt-6 w-full rounded-md bg-accent px-3 py-2 text-base font-medium text-on-accent transition-colors duration-100 hover:bg-accent-hover disabled:opacity-50"
          >
            {loading ? "Creating workspace…" : "Create workspace"}
          </button>
        </form>

        <p className="text-xs text-fg-muted">
          The address cannot be changed after you create the workspace.
        </p>
      </div>

      {/* RIGHT: live preview (hidden on phones) */}
     {/* RIGHT: live preview (hidden on phones) */}
<div className="sticky top-0 hidden h-dvh p-6 lg:block">
  <div className="flex h-full items-center justify-center rounded-2xl border border-line bg-inset p-8">
    <WorkspacePreview companyName={companyName} slug={slug} />
  </div>
</div>
    </div>
  );
}