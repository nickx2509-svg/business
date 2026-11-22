import { AuthError } from "./auth.errors";
import type { Purpose } from "./auth.validation";

async function sendEmail(to: string, subject: string, text: string) {
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    if (process.env.NODE_ENV === "production") throw new AuthError(500, "EMAIL_NOT_CONFIGURED", "We could not send the email right now.");
    // Development only: print the email so you can test without a provider
    console.log(`\n[DEV EMAIL] to=${to}\n${subject}\n${text}\n`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM ?? "ARGUS <onboarding@resend.dev>", to: [to], subject, text }),
  });
  if (!res.ok) {
    console.error("[auth] email provider error", res.status);
    throw new AuthError(502, "EMAIL_FAILED", "We could not send the email. Try again in a moment.");
  }
}

const COPY: Record<Purpose, { subject: string; lead: string }> = {
  VERIFY_EMAIL: { subject: "Verify your email for ARGUS", lead: "Use this code to verify your email address." },
  LOGIN: { subject: "Your ARGUS sign-in code", lead: "Use this code to sign in." },
  RESET_PASSWORD: { subject: "Reset your ARGUS password", lead: "Use this code to reset your password." },
};

export const sendCodeEmail = (to: string, purpose: Purpose, code: string) =>
  sendEmail(to, COPY[purpose].subject, `${COPY[purpose].lead}\n\n${code}\n\nThe code expires in 10 minutes. If you did not ask for it, ignore this email. Nobody at ARGUS will ever ask you for this code.`);

export const sendSecurityNotice = (to: string, what: string) =>
  sendEmail(to, "Security notice from ARGUS", `${what}\n\nIf this was not you, reset your password now and sign out of all devices.`).catch(() => undefined);