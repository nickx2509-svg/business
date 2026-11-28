"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import type { AuthFailure } from "../../lib/api/api-client";

export const inputCls =
  "w-full rounded-md border border-line-strong bg-surface px-3 py-2.5 text-base text-fg placeholder:text-fg-disabled outline-none transition-colors duration-100 focus:border-[#257DE0] focus:ring-1 focus:ring-[#257DE0] disabled:opacity-60";
const primary =
  "w-full rounded-md bg-accent px-3 py-2.5 text-base font-medium text-on-accent transition-colors duration-100 hover:bg-accent-hover disabled:opacity-60";
const secondary =
  "w-full rounded-md border border-line-strong px-3 py-2.5 text-base text-fg transition-colors duration-100 hover:bg-hover disabled:opacity-60";
const link = "text-sm text-fg-secondary underline underline-offset-2 transition-colors duration-100 hover:text-fg";

export const Back = ({ onClick }: { onClick: () => void }) => (
  <button type="button" onClick={onClick} className="mb-6 inline-flex items-center gap-1.5 text-sm text-fg-muted transition-colors duration-100 hover:text-fg">
    <ArrowLeft size={14} strokeWidth={1.7} /> Back
  </button>
);

/* Two modes:
   <Err e={error} field="email" />          shows the message for that one field
   <Err e={error} handled={["email"]} />    shows the general message, unless the error belongs to one of the handled fields */
function Err({ e, field, handled = [] }: { e: AuthFailure | null; field?: string; handled?: string[] }) {
  if (!e) return null;
  if (field) {
    return e.fields[field] ? <p role="alert" className="mt-1.5 text-sm text-danger">{e.fields[field]}</p> : null;
  }
  const belongsToAField = Object.keys(e.fields).some((k) => handled.includes(k));
  return belongsToAField ? null : <p role="alert" className="mt-4 text-sm text-danger">{e.message}</p>;
}

function Password({ id, label, value, onChange, error, autoComplete, autoFocus, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; error: AuthFailure | null;
  autoComplete: string; autoFocus?: boolean; hint?: string;
}) {
  const [show, setShow] = useState(false);
  const hasError = !!error?.fields[id];
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg">{label}</label>
      <div className="relative">
        <input id={id} type={show ? "text" : "password"} value={value} onChange={(e) => onChange(e.target.value)}
          autoComplete={autoComplete} autoFocus={autoFocus} aria-invalid={hasError} className={`${inputCls} pr-10`} />
        <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-fg-muted hover:text-fg">
          {show ? <EyeOff size={16} strokeWidth={1.6} /> : <Eye size={16} strokeWidth={1.6} />}
        </button>
      </div>
      <Err e={error} field={id} />
      {hint && !hasError && <p className="mt-1 text-xs text-fg-muted">{hint}</p>}
    </div>
  );
}

function CodeInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <input id="code" value={value} onChange={(e) => onChange(e.target.value.replace(/\D/g, "").slice(0, 6))}
      inputMode="numeric" autoComplete="one-time-code" autoFocus placeholder="000000"
      className={`${inputCls} text-center font-mono text-xl tracking-[0.4em]`} />
  );
}

/* ---------------- Step 1: email ---------------- */
export function EmailStep({ email, setEmail, onSubmit, loading, error, googleError }: {
  email: string; setEmail: (v: string) => void; onSubmit: () => void; loading: boolean; error: AuthFailure | null; googleError: string | null;
}) {
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} noValidate>
      <h1 className="font-display text-3xl text-fg">Welcome to ARGUS</h1>
      <p className="mt-2 mb-7 text-sm text-fg-secondary">Enter your work email to sign in or create an account.</p>

      <a href="/api/auth/google" className={`${secondary} block text-center`}>Continue with Google</a>
      {googleError && <p role="alert" className="mt-2 text-sm text-danger">{googleError}</p>}

      <div className="my-5 flex items-center gap-3"><span className="h-px flex-1 bg-line" /><span className="text-xs text-fg-muted">or</span><span className="h-px flex-1 bg-line" /></div>

      <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-fg">Work email</label>
      <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" autoFocus
        placeholder="you@company.com" aria-invalid={!!error?.fields.email} className={inputCls} />
      <Err e={error} field="email" />
      <Err e={error} handled={["email"]} />
      <button type="submit" disabled={loading || !email.trim()} className={`${primary} mt-5`}>{loading ? "Checking…" : "Continue"}</button>
    </form>
  );
}

/* ---------------- Existing account ---------------- */
export function LoginStep({ email, methods, onBack, onPassword, onCode, onForgot, loading, error }: {
  email: string; methods: { password: boolean; otp: boolean; google: boolean }; onBack: () => void;
  onPassword: (pw: string) => void; onCode: () => void; onForgot: () => void; loading: boolean; error: AuthFailure | null;
}) {
  const [pw, setPw] = useState("");
  return (
    <div>
      <Back onClick={onBack} />
      <h1 className="font-display text-3xl text-fg">Welcome back</h1>
      <p className="mt-2 mb-7 truncate text-sm text-fg-secondary">{email}</p>

      {methods.password ? (
        <form onSubmit={(e) => { e.preventDefault(); onPassword(pw); }} noValidate className="space-y-4">
          <Password id="password" label="Password" value={pw} onChange={setPw} error={error} autoComplete="current-password" autoFocus />
          <div className="flex justify-end"><button type="button" onClick={onForgot} className={link}>Forgot password?</button></div>
          <Err e={error} handled={["password"]} />
          <button type="submit" disabled={loading || !pw} className={primary}>{loading ? "Signing in…" : "Sign in"}</button>
          {methods.otp && (
            <button type="button" onClick={onCode} disabled={loading} className={secondary}>Email me a sign-in code</button>
          )}
        </form>
      ) : (
        <div className="space-y-4">
          <p className="text-sm text-fg-secondary">This account has no password. Get a code by email to sign in.</p>
          <Err e={error} />
          <button type="button" onClick={onCode} disabled={loading} className={primary}>{loading ? "Sending…" : "Email me a sign-in code"}</button>
          <button type="button" onClick={onForgot} className={`${link} block text-center`}>Set a password instead</button>
        </div>
      )}
    </div>
  );
}

/* ---------------- New account ---------------- */

/* ---------------- New account ---------------- */

export function RegisterStep({
  email,
  onBack,
  onSubmit,
  onSignIn,
  loading,
  error,
}: {
  email: string;
  onBack: () => void;
  onSubmit: (v: {
    name: string;
    password: string;
  }) => void;
  onSignIn: () => void;
  loading: boolean;
  error: AuthFailure | null;
}) {
  const [name, setName] = useState("");
  const [pw, setPw] = useState("");
  const [confirm, setConfirm] = useState("");

  const [local, setLocal] =
    useState<AuthFailure | null>(null);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      return setLocal({
        code: "VALIDATION_ERROR",
        message: "Enter your full name.",
        fields: {
          name: "Enter your full name.",
        },
      });
    }

    if (pw.length < 8) {
      return setLocal({
        code: "VALIDATION_ERROR",
        message: "Password is too short.",
        fields: {
          password: "Use at least 8 characters.",
        },
      });
    }

    if (pw !== confirm) {
      return setLocal({
        code: "VALIDATION_ERROR",
        message: "The passwords do not match.",
        fields: {
          confirm: "The passwords do not match.",
        },
      });
    }

    setLocal(null);

    onSubmit({
      name: name.trim(),
      password: pw,
    });
  };

  const shown = local ?? error;

  return (
    <div>
      <Back onClick={onBack} />

      <h1 className="font-display text-3xl text-fg">
        Create your account
      </h1>

      <p className="mt-2 mb-7 truncate text-sm text-fg-secondary">
        {email}
      </p>

      <form
        onSubmit={submit}
        noValidate
        className="space-y-4"
      >
        <div>
          <label
            htmlFor="name"
            className="mb-1.5 block text-sm font-medium text-fg"
          >
            Full name
          </label>

          <input
            id="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setLocal(null);
            }}
            autoComplete="name"
            autoFocus
            maxLength={60}
            aria-invalid={!!shown?.fields.name}
            className={inputCls}
          />

          <Err e={shown} field="name" />
        </div>

        <Password
          id="password"
          label="Create password"
          value={pw}
          onChange={(value) => {
            setPw(value);
            setLocal(null);
          }}
          error={shown}
          autoComplete="new-password"
          hint="At least 8 characters."
        />

        <Password
          id="confirm"
          label="Confirm password"
          value={confirm}
          onChange={(value) => {
            setConfirm(value);
            setLocal(null);
          }}
          error={shown}
          autoComplete="new-password"
        />

        <Err
          e={shown}
          handled={["name", "password", "confirm"]}
        />

        <button
          type="submit"
          disabled={
            loading ||
            !name.trim() ||
            !pw ||
            !confirm
          }
          className={primary}
        >
          {loading
            ? "Creating account…"
            : "Create account"}
        </button>
      </form>

      {error?.code === "ACCOUNT_EXISTS" && (
        <button
          type="button"
          onClick={onSignIn}
          disabled={loading}
          className={`${link} mt-5`}
        >
          Sign in instead
        </button>
      )}
    </div>
  );
}


/* ---------------- Code entry (verify email, or sign in with a code) ---------------- */
export function CodeStep({ email, purpose, onBack, onSubmit, onResend, loading, error }: {
  email: string; purpose: "VERIFY_EMAIL" | "LOGIN"; onBack: () => void; onSubmit: (code: string) => void; onResend: () => void; loading: boolean; error: AuthFailure | null;
}) {
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(60);

  useEffect(() => {
    if (wait <= 0) return;
    const id = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(id);
  }, [wait]);

  return (
    <div>
      <Back onClick={onBack} />
      <h1 className="font-display text-3xl text-fg">Check your email</h1>
      <p className="mt-2 mb-7 text-sm text-fg-secondary">
        We sent a 6-digit code to <span className="text-fg">{email}</span>. {purpose === "VERIFY_EMAIL" ? "Enter it to verify your email." : "Enter it to sign in."}
      </p>
      <form onSubmit={(e) => { e.preventDefault(); onSubmit(code); }} noValidate>
        <label htmlFor="code" className="mb-1.5 block text-sm font-medium text-fg">Code</label>
        <CodeInput value={code} onChange={setCode} />
        <Err e={error} field="code" />
        <Err e={error} handled={["code"]} />
        <button type="submit" disabled={loading || code.length !== 6} className={`${primary} mt-5`}>{loading ? "Verifying…" : "Verify"}</button>
      </form>
      <p className="mt-5 text-sm text-fg-muted">
        Did not get it?{" "}
        {wait > 0 ? <span>Resend in {wait}s</span> : (
          <button type="button" onClick={() => { onResend(); setWait(60); }} className={link}>Send a new code</button>
        )}
      </p>
    </div>
  );
}

/* ---------------- Forgot password: ask, then code + new password ---------------- */
export function RecoveryStep({ email, sent, onBack, onSend, onReset, loading, error }: {
  email: string; sent: boolean; onBack: () => void; onSend: () => void; onReset: (code: string, password: string) => void; loading: boolean; error: AuthFailure | null;
}) {
  const [code, setCode] = useState("");
  const [pw, setPw] = useState("");

  if (!sent) {
    return (
      <div>
        <Back onClick={onBack} />
        <h1 className="font-display text-3xl text-fg">Reset your password</h1>
        <p className="mt-2 mb-7 text-sm text-fg-secondary">We will email a code to <span className="text-fg">{email}</span>.</p>
        <Err e={error} />
        <button type="button" onClick={onSend} disabled={loading} className={`${primary} mt-2`}>{loading ? "Sending…" : "Send reset code"}</button>
      </div>
    );
  }
  return (
    <div>
      <Back onClick={onBack} />
      <h1 className="font-display text-3xl text-fg">Choose a new password</h1>
      <p className="mt-2 mb-7 text-sm text-fg-secondary">If that email has an account, a code is on its way. Enter it with your new password.</p>
      <form onSubmit={(e) => { e.preventDefault(); onReset(code, pw); }} noValidate className="space-y-4">
        <div>
          <label htmlFor="code" className="mb-1.5 block text-sm font-medium text-fg">Code</label>
          <CodeInput value={code} onChange={setCode} />
          <Err e={error} field="code" />
        </div>
        <Password id="password" label="New password" value={pw} onChange={setPw} error={error} autoComplete="new-password"
          hint="At least 8 characters. You will be signed out on all devices." />
        <Err e={error} handled={["code", "password"]} />
        <button type="submit" disabled={loading || code.length !== 6 || !pw} className={primary}>{loading ? "Saving…" : "Reset password"}</button>
        <button type="button" onClick={onSend} disabled={loading} className={`${link} block text-center`}>Send a new code</button>
      </form>
    </div>
  );
}