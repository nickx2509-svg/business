import { AuthError } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { signInWithGoogle, verifyIdToken } from "../../../../../lib/auth/google.service";
import { getClient, openSession, sessionResponse } from "../../../../../lib/auth/session.service";


export const POST = api(async (req) => {
  const b = await readBody(req);
  const ids = (process.env.GOOGLE_MOBILE_CLIENT_IDS ?? "").split(",").map((s) => s.trim()).filter(Boolean);
  if (typeof b.idToken !== "string" || ids.length === 0) throw new AuthError(400, "GOOGLE_FAILED", "Google sign-in failed.");
  const claims = await verifyIdToken(b.idToken, ids, typeof b.nonce === "string" ? b.nonce : undefined);
  const userId = await signInWithGoogle(claims);
  return sessionResponse(req, await openSession(userId, getClient(req, b.deviceName)));
});