import crypto from "crypto";
import { SignJWT, jwtVerify, errors } from "jose";
import { ACCESS_TTL_S } from "./auth.constants";

const ISSUER = "argus";

export function jwtKey() {
  const s = process.env.AUTH_JWT_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_JWT_SECRET must be set to 32+ characters");
  return new TextEncoder().encode(s);
}

export const signAccess = (userId: string, sid: string) =>
  new SignJWT({ sid })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuer(ISSUER)
    .setAudience("argus-api")
    .setIssuedAt()
    .setExpirationTime(`${ACCESS_TTL_S}s`)
    .sign(jwtKey());

export type Inspected =
  | { state: "valid"; userId: string; sid: string }
  | { state: "expired" | "invalid" };

export async function inspectAccess(token: string): Promise<Inspected> {
  const key = jwtKey();
  try {
    const { payload } = await jwtVerify(token, key, { issuer: ISSUER, audience: "argus-api", algorithms: ["HS256"] });
    if (typeof payload.sub !== "string" || typeof payload.sid !== "string") return { state: "invalid" };
    return { state: "valid", userId: payload.sub, sid: payload.sid };
  } catch (e) {
    return { state: e instanceof errors.JWTExpired ? "expired" : "invalid" };
  }
}

/* Short signed blob for the Google OAuth cookie (state, nonce, PKCE verifier) */
export const signOauth = (data: Record<string, string>) =>
  new SignJWT(data).setProtectedHeader({ alg: "HS256" }).setIssuer(ISSUER).setAudience("argus-oauth").setExpirationTime("10m").sign(jwtKey());

export async function readOauth(token: string) {
  try {
    const { payload } = await jwtVerify(token, jwtKey(), { issuer: ISSUER, audience: "argus-oauth", algorithms: ["HS256"] });
    return payload as Record<string, string>;
  } catch {
    return null;
  }
}

export const newRefreshToken = () => crypto.randomBytes(32).toString("base64url");
export const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");