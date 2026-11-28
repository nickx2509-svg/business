
"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";

import {
  useAuthApi,
  type EmailCheck,
  type SessionResult,
} from "../../hook/auth/useAuth";

import AuthVideoPanel from "./AuthVideoPanel";

import {
  CodeStep,
  EmailStep,
  LoginStep,
  RecoveryStep,
  RegisterStep,
} from "./AuthSteps";

type Step =
  | "email"
  | "login"
  | "register"
  | "code"
  | "recover";

type Purpose = "VERIFY_EMAIL" | "LOGIN";

export default function AuthPage() {
  const api = useAuthApi();
  const params = useSearchParams();

  // ============================================================
  // STATE
  // ============================================================

  const [step, setStep] = useState<Step>("email");

  const [email, setEmail] = useState("");

  const [methods, setMethods] = useState({
    password: true,
    otp: true,
    google: false,
  });

  const [purpose, setPurpose] =
    useState<Purpose>("LOGIN");

  const [recoverySent, setRecoverySent] =
    useState(false);

  const googleError = params.get("error")
    ? "Google sign-in did not work. Try again or use your email."
    : null;

  // ============================================================
  // NAVIGATION
  // ============================================================

  const go = (to: Step) => {
    api.clearError();
    setStep(to);
  };

  // ============================================================
  // FINISH AUTHENTICATION
  // ============================================================

  const finish = (result: SessionResult | null) => {
    if (!result) return;

    if ("needsVerification" in result) {
      setPurpose("VERIFY_EMAIL");
      go("code");
      return;
    }

    window.location.assign(result.next);
  };

  // ============================================================
  // CHECK EMAIL
  // ============================================================

  const onEmail = async () => {
    const result = (await api.checkEmail(
      email.trim().toLowerCase()
    )) as EmailCheck | null;

    if (!result) return;

    setEmail(result.email);

    if (result.next === "register") {
      go("register");
      return;
    }

    setMethods(result.methods);

    go("login");
  };

  // ============================================================
  // PASSWORD LOGIN
  // ============================================================

  const onPasswordLogin = async (
    password: string
  ) => {
    const result = await api.login(
      email,
      password
    );

    finish(result);
  };

  // ============================================================
  // REGISTRATION
  // ============================================================

  const onRegister = async (values: {
    name: string;
    password: string;
  }) => {
    const result = await api.register({
      name: values.name,
      email,
      password: values.password,
    });

    if (!result) return;

    // Registration completed and session created.
    // Follow the server's workspace/onboarding redirect.

    if (
      "next" in result &&
      typeof result.next === "string"
    ) {
      window.location.assign(result.next);
      return;
    }

    // Email verification is required by the server.

    setPurpose("VERIFY_EMAIL");

    go("code");
  };

  // ============================================================
  // REQUEST EMAIL CODE
  // ============================================================

  const requestCode = async (p: Purpose) => {
    const sent = await api.sendOtp(email, p);

    if (!sent) return;

    setPurpose(p);

    go("code");
  };

  // ============================================================
  // VERIFY EMAIL CODE
  // ============================================================

  const onVerifyCode = async (code: string) => {
    const result = await api.verifyOtp(
      email,
      code,
      purpose
    );

    finish(result);
  };

  // ============================================================
  // PASSWORD RECOVERY
  // ============================================================

  const onForgotPassword = () => {
    setRecoverySent(false);
    go("recover");
  };

  const onSendRecovery = async () => {
    const sent = await api.forgot(email);

    if (sent) {
      setRecoverySent(true);
    }
  };

  const onResetPassword = async (
    code: string,
    password: string
  ) => {
    const reset = await api.reset(
      email,
      code,
      password
    );

    if (!reset) return;

    go("login");

    const result = await api.login(
      email,
      password
    );

    if (result) {
      finish(result);
    }
  };

  // ============================================================
  // UI
  // ============================================================

  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]">

      <div className="flex flex-col justify-between px-6 py-8 sm:px-12">

        {/* Logo */}

        <div className="flex items-center gap-2.5">
          <img
            src="/Logo.svg"
            alt=""
            className="h-7 w-auto"
          />

          <span className="text-sm font-semibold tracking-wide text-fg">
            ARGUS
          </span>
        </div>

        {/* Authentication content */}

        <div className="w-full max-w-sm">

          {/* EMAIL */}

          {step === "email" && (
            <EmailStep
              email={email}
              setEmail={setEmail}
              onSubmit={onEmail}
              loading={api.loading}
              error={api.error}
              googleError={googleError}
            />
          )}

          {/* LOGIN */}

          {step === "login" && (
            <LoginStep
              email={email}
              methods={methods}
              loading={api.loading}
              error={api.error}
              onBack={() => go("email")}
              onForgot={onForgotPassword}
              onPassword={onPasswordLogin}
              onCode={() => requestCode("LOGIN")}
            />
          )}

          {/* REGISTER */}

          {step === "register" && (
            <RegisterStep
              email={email}
              loading={api.loading}
              error={api.error}
              onBack={() => go("email")}
              onSignIn={onEmail}
              onSubmit={onRegister}
            />
          )}

          {/* OTP VERIFICATION */}

          {step === "code" && (
            <CodeStep
              email={email}
              purpose={purpose}
              loading={api.loading}
              error={api.error}
              onBack={() =>
                go(
                  purpose === "VERIFY_EMAIL"
                    ? "register"
                    : "login"
                )
              }
              onSubmit={onVerifyCode}
              onResend={() => requestCode(purpose)}
            />
          )}

          {/* PASSWORD RECOVERY */}

          {step === "recover" && (
            <RecoveryStep
              email={email}
              sent={recoverySent}
              loading={api.loading}
              error={api.error}
              onBack={() => go("login")}
              onSend={onSendRecovery}
              onReset={onResetPassword}
            />
          )}
        </div>

        {/* Footer */}

        <p className="text-xs text-fg-muted">
          Protected sign-in. We never ask for your
          password by email.
        </p>
      </div>

      {/* Video panel */}

      <AuthVideoPanel />
    </div>
  );
}
