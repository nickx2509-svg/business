import crypto from "crypto";
import { createRemoteJWKSet, jwtVerify } from "jose";
import User from "../../model/user.model";
import { AuthError } from "./auth.errors";

const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
const ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

export const pkce = () => {
  const verifier = crypto.randomBytes(32).toString("base64url");
  return { verifier, challenge: crypto.createHash("sha256").update(verifier).digest("base64url") };
};

export async function exchangeCode(code: string, verifier: string, redirectUri: string) {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code, code_verifier: verifier, redirect_uri: redirectUri, grant_type: "authorization_code",
      client_id: process.env.GOOGLE_CLIENT_ID ?? "", client_secret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
  });
  if (!res.ok) throw new AuthError(400, "GOOGLE_FAILED", "Google sign-in failed.");
  const json = (await res.json()) as { id_token?: string };
  if (!json.id_token) throw new AuthError(400, "GOOGLE_FAILED", "Google sign-in failed.");
  return json.id_token;
}

export type GoogleClaims = { sub: string; email: string; name: string; picture?: string };

/* Verifies signature, issuer, audience, expiry and (when given) the nonce */
export async function verifyIdToken(idToken: string, audiences: string[], nonce?: string): Promise<GoogleClaims> {
  try {
    const { payload } = await jwtVerify(idToken, JWKS, { issuer: ISSUERS, audience: audiences });
    if (nonce && payload.nonce !== nonce) throw new Error("nonce");
    if (payload.email_verified !== true || typeof payload.email !== "string" || typeof payload.sub !== "string") throw new Error("unverified");
    return { sub: payload.sub, email: payload.email.toLowerCase(), name: String(payload.name ?? payload.email), picture: typeof payload.picture === "string" ? payload.picture : undefined };
  } catch {
    throw new AuthError(401, "GOOGLE_FAILED", "Google sign-in failed.");
  }
}

/* Account linking rules (the takeover-safe version):
   1. Known googleId -> that account.
   2. Same email, account verified -> link (Google has verified this email).
   3. Same email, account NOT verified -> it may be a squatter's sign-up. Wipe its password, then link.
   4. No account -> create one, already verified. */
export async function signInWithGoogle(g: GoogleClaims): Promise<string> {
  const byGoogle = await User.findOne({ googleId: g.sub }).select("status");
  if (byGoogle) {
    if (byGoogle.status === "DISABLED") throw new AuthError(403, "ACCOUNT_DISABLED", "This account has been disabled. Contact your admin.");
    return String(byGoogle._id);
  }

  const byEmail = await User.findOne({ email: g.email }).select("status emailVerifiedAt");
  if (byEmail) {
    if (byEmail.status === "DISABLED") throw new AuthError(403, "ACCOUNT_DISABLED", "This account has been disabled. Contact your admin.");
    const set: Record<string, unknown> = { googleId: g.sub, emailVerifiedAt: byEmail.emailVerifiedAt ?? new Date() };
    const update: Record<string, unknown> = { $set: set };
    if (!byEmail.emailVerifiedAt) update.$unset = { password: 1 };
    await User.updateOne({ _id: byEmail._id }, update);
    return String(byEmail._id);
  }

  try {
    const u = await User.create({ name: g.name, email: g.email, image: g.picture, googleId: g.sub, status: "ACTIVE", emailVerifiedAt: new Date() });
    return String(u._id);
  } catch (e) {
    if ((e as { code?: number }).code === 11000) {
      const again = await User.findOne({ email: g.email }).select("_id");
      if (again) return String(again._id);
    }
    throw e;
  }
}