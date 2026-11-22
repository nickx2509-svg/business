"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useAcceptInvite } from "../../hook/useAcceptInvites";
import { post } from "../../lib/api/api-client";

const field =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-disabled disabled:opacity-60";

export default function AcceptInviteForm() {
  const token = useSearchParams().get("token");
  const { state, accept, submitting, error } = useAcceptInvite(token);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const [joining, setJoining] = useState(false);

  const invite = state.status === "valid" ? state.invite : null;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invite || submitting || joining) return;
    setLocalError(null);

    if (!invite.accountExists) {
      if (name.trim().length < 2) return setLocalError("Enter your name.");
      if (password.length < 8) return setLocalError("Password must be at least 8 characters.");
      if (password !== confirm) return setLocalError("The passwords do not match.");
    } else if (!password) {
      return setLocalError("Enter your password.");
    }

    // remove: import { signIn } from "next-auth/react";
// ...inside submit, after `if (!ok) return;`:
setJoining(true);
try {
  const r = await post<{ next: string }>("/api/auth/login", { email: invite.email, password });
  window.location.assign(r.next);
} catch {
  window.location.assign("/auth/login");
}

    const ok = await accept({ name: invite.accountExists ? undefined : name.trim(), password });
    if (!ok) return;

    setJoining(true);
    const res = await signIn("credentials", { redirect: false, email: invite.email, password });
    // "/" sends the user to their newest workspace
    window.location.assign(res?.error ? "/auth/login" : "/");
  };

  const shownError = localError ?? error;

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* LEFT */}
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12">
        <div className="flex items-center gap-2">
          <svg width="26" height="26" viewBox="0 0 40 40" fill="none" aria-hidden="true">
            <path d="M14 30 L18 11" stroke="var(--fg)" strokeWidth="7" strokeLinecap="round" />
            <path d="M26 30 L22 11" stroke="var(--fg)" strokeWidth="7" strokeLinecap="round" />
            <path d="M18.5 22 H21.5" stroke="var(--fg)" strokeWidth="3" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-semibold tracking-wide text-fg">ARGUS</span>
        </div>

        {state.status === "loading" && (
          <div className="w-full max-w-sm space-y-3" aria-busy="true">
            <div className="h-7 w-48 animate-pulse rounded bg-active" />
            <div className="h-4 w-64 animate-pulse rounded bg-active" />
            <div className="h-10 w-full animate-pulse rounded bg-active" />
          </div>
        )}

        {state.status === "invalid" && (
          <div className="w-full max-w-sm">
            <h1 className="text-xl font-semibold text-fg">This invite is not valid</h1>
            <p className="mt-2 text-sm leading-6 text-fg-secondary">
              The link may have expired, been used already, or been cancelled. Ask the person who invited you to send a new one.
            </p>
            <Link href="/auth/login" className="mt-6 inline-flex h-10 items-center rounded-md bg-accent px-4 text-base font-medium text-on-accent transition-colors duration-100 hover:bg-accent-hover">
              Go to sign in
            </Link>
          </div>
        )}

        {invite && (
          <form onSubmit={submit} noValidate className="w-full max-w-sm">
            <h1 className="text-xl font-semibold text-fg">Join {invite.companyName}</h1>
            <p className="mt-1 mb-6 text-sm text-fg-secondary">
              {invite.inviterName} invited you as {invite.role === "MANAGER" ? "a manager" : "an employee"}.
              {invite.accountExists ? " Enter your password to join." : " Set up your account to join."}
            </p>

            <label className="mb-1.5 block text-sm font-medium text-fg">Email</label>
            <input value={invite.email} readOnly aria-readonly="true" className={`${field} opacity-70`} />

            {!invite.accountExists && (
              <>
                <label htmlFor="ai-name" className="mb-1.5 mt-4 block text-sm font-medium text-fg">Full name</label>
                <input id="ai-name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" maxLength={60} autoFocus disabled={submitting || joining} className={field} />
              </>
            )}

            <label htmlFor="ai-pw" className="mb-1.5 mt-4 block text-sm font-medium text-fg">
              {invite.accountExists ? "Your password" : "Create a password"}
            </label>
            <input id="ai-pw" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={invite.accountExists ? "current-password" : "new-password"} autoFocus={invite.accountExists} disabled={submitting || joining} className={field} />
            {!invite.accountExists && <p className="mt-1 text-xs text-fg-muted">At least 8 characters.</p>}

            {!invite.accountExists && (
              <>
                <label htmlFor="ai-cf" className="mb-1.5 mt-4 block text-sm font-medium text-fg">Confirm password</label>
                <input id="ai-cf" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" disabled={submitting || joining} className={field} />
              </>
            )}

            {shownError && <p role="alert" className="mt-4 text-sm text-danger">{shownError}</p>}

            <button type="submit" disabled={submitting || joining} className="mt-6 w-full rounded-md bg-accent px-3 py-2 text-base font-medium text-on-accent transition-colors duration-100 hover:bg-accent-hover disabled:opacity-60">
              {joining ? "Signing you in…" : submitting ? "Joining…" : `Join ${invite.companyName}`}
            </button>
          </form>
        )}

        <p className="text-xs text-fg-muted">By joining you agree to your company&rsquo;s workspace rules.</p>
      </div>

      {/* RIGHT: dark summary */}
      <div className="hidden items-center justify-center border-l border-line bg-[#191919] p-10 lg:flex">
        {invite ? (
          <div className="w-full max-w-sm rounded-xl border border-white/10 bg-[#202020] p-6 text-white">
            <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/[0.12] text-[20px] font-semibold">
              {(Array.from(invite.companyName.trim())[0] ?? "A").toUpperCase()}
            </span>
            <p className="mt-4 text-[18px] font-semibold">{invite.companyName}</p>
            <dl className="mt-5 divide-y divide-white/10 text-[13.5px]">
              {[
                { k: "Role", v: invite.role === "MANAGER" ? "Manager" : "Employee" },
                ...(invite.jobTitle ? [{ k: "Position", v: invite.jobTitle }] : []),
                { k: "Invited by", v: invite.inviterName },
                { k: "Expires", v: new Date(invite.expiresAt).toLocaleDateString() },
              ].map((r) => (
                <div key={r.k} className="flex gap-3 py-2.5">
                  <dt className="w-24 shrink-0 text-[#8E8E8E]">{r.k}</dt>
                  <dd className="min-w-0 flex-1 truncate">{r.v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-[12.5px] leading-5 text-[#8E8E8E]">
              You will see tasks assigned to you, submit proof of your work and talk with your team.
            </p>
          </div>
        ) : (
          <p className="text-[13px] text-[#6F6F6F]">Workspace invite</p>
        )}
      </div>
    </div>
  );
}