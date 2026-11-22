import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import { limited } from "../../../../lib/rateLimit";
import { getClient } from "../../../../lib/auth/session.service";
import { pkce } from "../../../../lib/auth/google.service";
import { signOauth } from "../../../../lib/auth/token.service";
import { COOKIE, SECURE } from "../../../../lib/auth/auth.constants";


export async function GET(req: NextRequest) {
  if (limited(`gstart:${getClient(req).ip}`, 20, 60_000)) return NextResponse.redirect(`${APP_URL}/auth/login?error=rate_limited`);
  const state = crypto.randomBytes(16).toString("base64url");
  const nonce = crypto.randomBytes(16).toString("base64url");
  const { verifier, challenge } = pkce();

  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID ?? "",
    redirect_uri: `$/api/auth/google/callback`,
    response_type: "code", scope: "openid email profile",
    state, nonce, code_challenge: challenge, code_challenge_method: "S256", prompt: "select_account",
  }).toString();

  const res = NextResponse.redirect(url);
  res.cookies.set(COOKIE.oauth, await signOauth({ state, nonce, verifier }), {
    httpOnly: true, secure: SECURE, sameSite: "lax", path: "/api/auth/google", maxAge: 600,
  });
  return res;
}