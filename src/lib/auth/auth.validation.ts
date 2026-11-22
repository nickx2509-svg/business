import { AuthError } from "./auth.errors";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const bad = (field: string, message: string) => new AuthError(400, "VALIDATION_ERROR", message, { [field]: message });

export function parseEmail(v: unknown) {
  const e = typeof v === "string" ? v.trim().toLowerCase() : "";
  if (!e || e.length > 254 || !EMAIL_RE.test(e)) throw bad("email", "Enter a valid email address.");
  return e;
}

export function parsePassword(v: unknown, field = "password") {
  if (typeof v !== "string" || v.length < 8) throw bad(field, "Use at least 8 characters.");
  if (v.length > 128) throw bad(field, "Use at most 128 characters.");
  return v;
}

export function parseName(v: unknown) {
  const n = typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "";
  if (n.length < 2 || n.length > 60) throw bad("name", "Enter your full name (2 to 60 characters).");
  return n;
}

export function parseCode(v: unknown) {
  const c = typeof v === "string" ? v.replace(/\s/g, "") : "";
  if (!/^\d{6}$/.test(c)) throw bad("code", "Enter the 6-digit code.");
  return c;
}

export type Purpose = "VERIFY_EMAIL" | "LOGIN" | "RESET_PASSWORD";
export function parsePurpose(v: unknown, allowed: Purpose[]): Purpose {
  if (typeof v !== "string" || !allowed.includes(v as Purpose)) throw new AuthError(400, "VALIDATION_ERROR", "Invalid request.");
  return v as Purpose;
}