"use client";

import { useState } from "react";
import axios from "axios";
import { signIn } from "next-auth/react";

type Props = {
  onFocus?: () => void;
};

const MIN_PASSWORD = 8;

const inputClass =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base text-fg placeholder:text-fg-disabled disabled:opacity-60";

export default function RegisterForm({ onFocus }: Props) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setServerError(null);

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password) {
      setServerError("All fields are required.");
      return;
    }
    if (password.length < MIN_PASSWORD) {
      setServerError(`Password must be at least ${MIN_PASSWORD} characters.`);
      return;
    }

    try {
      setLoading(true);

      // 1. Create the global user identity
      await axios.post("/api/auth/register", {
        name: cleanName,
        email: cleanEmail,
        password,
      });

      // 2. Auto login (no redirect, we handle it)
      const res = await signIn("credentials", {
        redirect: false,
        email: cleanEmail,
        password,
      });

      if (res?.error) {
        setServerError("Account created, but sign-in failed. Please log in.");
        setLoading(false);
        return;
      }

      // 3. Full page load so the fresh cookie is used.
      //    Middleware decides: onboarding or dashboard.
      window.location.assign("/dashboard");
    } catch (err: any) {
      setServerError(
        err?.response?.data?.message ||
          err?.response?.data?.error ||
          "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleRegister} noValidate className="w-full max-w-sm">
      <h1 className="text-xl font-semibold text-fg">Create your account</h1>
      <p className="mt-1 mb-6 text-sm text-fg-secondary">
        Next, you will set up your company workspace.
      </p>

      <button
        type="button"
        disabled={loading}
        onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
        className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-base font-medium text-fg transition-colors hover:bg-hover disabled:opacity-60"
      >
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-xs text-fg-muted">or</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <div className="space-y-4">
        <div>
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-fg">
            Full name
          </label>
          <input
            id="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onFocus={onFocus}
            autoComplete="name"
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-fg">
            Work email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={onFocus}
            autoComplete="email"
            disabled={loading}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-fg">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onFocus={onFocus}
            autoComplete="new-password"
            disabled={loading}
            className={inputClass}
          />
          <p className="mt-1 text-xs text-fg-muted">At least {MIN_PASSWORD} characters.</p>
        </div>
      </div>

      {serverError && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {serverError}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="mt-5 w-full rounded-md bg-accent px-3 py-2 text-base font-medium text-on-accent transition-colors hover:bg-accent-hover disabled:opacity-60"
      >
        {loading ? "Creating account…" : "Create account"}
      </button>
    </form>
  );
}