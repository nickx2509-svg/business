import { NextRequest, NextResponse } from "next/server";
import { COOKIE } from "./lib/auth/auth.constants";
import { inspectAccess } from "./lib/auth/token.service";

/* Pages anyone can open. Marketing pages live here too. */
const PUBLIC_EXACT = ["/", "/pricing", "/features", "/how-it-works", "/security", "/faq"];
const PUBLIC_PREFIX = ["/auth/login", "/auth/register", "/auth/accept-invite", "/auth/refresh", "/api/"];

/* Pages for signed-in people who do not have a workspace yet or must pick one */
const SIGNED_IN_SETUP = ["/auth/onboarding", "/auth/workspaces"];

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const go = (p: string) => NextResponse.redirect(new URL(p, req.url));

  const isPublic = PUBLIC_EXACT.includes(pathname) || PUBLIC_PREFIX.some((p) => pathname.startsWith(p));

  const raw = req.cookies.get(COOKIE.access)?.value;
  const t = raw ? await inspectAccess(raw) : { state: "invalid" as const };
  const signedIn = t.state === "valid";

  /* The 15-minute token expired but a refresh cookie may exist: renew it once.
     Never do this for /auth/refresh itself, or it loops. */
  if (!signedIn && t.state === "expired" && !pathname.startsWith("/auth/refresh") && !pathname.startsWith("/api/")) {
    return go(`/auth/refresh?next=${encodeURIComponent(pathname + search)}`);
  }

  if (isPublic) {
    // Signed-in people have no reason to see the sign-in pages
    if (signedIn && (pathname === "/auth/login" || pathname === "/auth/register")) return go("/");
    return NextResponse.next();
  }

  if (SIGNED_IN_SETUP.includes(pathname)) return signedIn ? NextResponse.next() : go("/auth/login");

  return signedIn ? NextResponse.next() : go("/auth/login");
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|gif|svg|webp|ico|mp4|webm|mov|mp3|css|js|map|woff|woff2)$).*)",
  ],
};