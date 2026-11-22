import { NextRequest, NextResponse } from "next/server";
import { COOKIE } from "../../../../../lib/auth/auth.constants";
import { readOauth } from "../../../../../lib/auth/token.service";
import { exchangeCode, signInWithGoogle, verifyIdToken } from "../../../../../lib/auth/google.service";
import connectDB from "../../../../../lib/db";
import { getClient, openSession, setWebCookies } from "../../../../../lib/auth/session.service";


const back = (reason: string) => {
  const res = NextResponse.redirect(`/auth/login?error=${reason}`);
  res.cookies.set(COOKIE.oauth, "", { path: "/api/auth/google", maxAge: 0 });
  return res;
};

export async function GET(req: NextRequest) {
  try {
    const p = req.nextUrl.searchParams;
    const code = p.get("code");
    const saved = await readOauth(req.cookies.get(COOKIE.oauth)?.value ?? "");
    // state must match the one we put in the cookie, or this callback is not ours
    if (p.get("error") || !code || !saved || !p.get("state") || p.get("state") !== saved.state) return back("google_failed");

    const idToken = await exchangeCode(code, saved.verifier, `/api/auth/google/callback`);
    const claims = await verifyIdToken(idToken, [process.env.GOOGLE_CLIENT_ID ?? ""], saved.nonce);

    await connectDB();
    const userId = await signInWithGoogle(claims);
    const s = await openSession(userId, getClient(req));

    const res = NextResponse.redirect(new URL(s.next,));
    setWebCookies(res, s.issued);
    res.cookies.set(COOKIE.oauth, "", { path: "/api/auth/google", maxAge: 0 });
    return res;
  } catch (e) {
    console.error("[auth] google callback failed:", e instanceof Error ? e.message : "unknown");
    return back("google_failed");
  }
}