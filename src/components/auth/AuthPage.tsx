"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthApi, type EmailCheck, type SessionResult } from "../../hook/auth/useAuth";
import AuthVideoPanel from "./AuthVideoPanel";
import { CodeStep, EmailStep, LoginStep, RecoveryStep, RegisterStep } from "./AuthSteps";

type Step = "email" | "login" | "register" | "code" | "recover";

export default function AuthPage() {
  const api = useAuthApi();
  const params = useSearchParams();
  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [methods, setMethods] = useState({ password: true, otp: true, google: false });
  const [purpose, setPurpose] = useState<"VERIFY_EMAIL" | "LOGIN">("LOGIN");
  const [recoverySent, setRecoverySent] = useState(false);

  const googleError = params.get("error") ? "Google sign-in did not work. Try again or use your email." : null;
  const go = (to: Step) => { api.clearError(); setStep(to); };

  /* The server decides where to land. We only follow it. */
  const finish = (r: SessionResult | null) => {
    if (!r) return;
    if ("needsVerification" in r) { setPurpose("VERIFY_EMAIL"); return go("code"); }
    window.location.assign(r.next);
  };

  const onEmail = async () => {
    const r = (await api.checkEmail(email)) as EmailCheck | null;
    if (!r) return;
    setEmail(r.email);
    if (r.next === "register") return go("register");
    setMethods(r.methods);
    go("login");
  };

  const requestCode = async (p: "LOGIN" | "VERIFY_EMAIL") => {
    if (await api.sendOtp(email, p)) { setPurpose(p); go("code"); }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]">
      <div className="flex flex-col justify-between px-6 py-8 sm:px-12">
        <div className="flex items-center gap-2.5">
          <img src="/Logo.svg" alt="" className="h-7 w-auto" />
          <span className="text-sm font-semibold tracking-wide text-fg">ARGUS</span>
        </div>

        <div className="w-full max-w-sm">
          {step === "email" && <EmailStep email={email} setEmail={setEmail} onSubmit={onEmail} loading={api.loading} error={api.error} googleError={googleError} />}
          {step === "login" && (
            <LoginStep email={email} methods={methods} loading={api.loading} error={api.error}
              onBack={() => go("email")} onForgot={() => { setRecoverySent(false); go("recover"); }}
              onPassword={async (pw) => finish(await api.login(email, pw))} onCode={() => requestCode("LOGIN")} />
          )}
          {step === "register" && (
            <RegisterStep email={email} loading={api.loading} error={api.error}
              onBack={() => go("email")} onSignIn={onEmail}
              onSubmit={async (v) => {
                const r = await api.register({ ...v, email });
                if (!r) return; // the error is shown on screen
                setPurpose("VERIFY_EMAIL");
                go("code");
              }} />
          )}
          {step === "code" && (
            <CodeStep email={email} purpose={purpose} loading={api.loading} error={api.error}
              onBack={() => go(purpose === "VERIFY_EMAIL" ? "register" : "login")}
              onSubmit={async (code) => finish(await api.verifyOtp(email, code, purpose))}
              onResend={() => requestCode(purpose)} />
          )}
          {step === "recover" && (
            <RecoveryStep email={email} sent={recoverySent} loading={api.loading} error={api.error} onBack={() => go("login")}
              onSend={async () => { if (await api.forgot(email)) setRecoverySent(true); }}
              onReset={async (code, pw) => {
                if (!(await api.reset(email, code, pw))) return;
                const r = await api.login(email, pw);
                if (r) finish(r); else go("login");
              }} />
          )}
        </div>

        <p className="text-xs text-fg-muted">Protected sign-in. We never ask for your password by email.</p>
      </div>

      <AuthVideoPanel />
    </div>
  );
}