
import { NextRequest, NextResponse } from "next/server";

import { COOKIE } from "./lib/auth/auth.constants";
import { inspectAccess } from "./lib/auth/token.service";

/* =====================================================
   PUBLIC ROUTES
===================================================== */

const PUBLIC_EXACT = [
  "/",
  "/pricing",
  "/contact-sales",
];

const MARKETING = [
  "/product",
  "/enterprise",
  "/developers",
  "/resources",
  "/legal",
];

const AUTH_ENTRY = [
  "/auth/login",
  "/auth/register",
];

const PUBLIC_AUTH = [
  "/auth/refresh",
  "/accept-invite",
  "/auth/accept-invite",
];

const SIGNED_IN_SETUP = [
  "/auth/onboarding",
  "/auth/workspaces",
];

/* =====================================================
   ROUTE HELPERS
===================================================== */

function matchesRoute(
  pathname: string,
  route: string
) {
  return (
    pathname === route ||
    pathname.startsWith(`${route}/`)
  );
}

/* =====================================================
   PROXY
===================================================== */

export async function proxy(req: NextRequest) {
  const { pathname, search } = req.nextUrl;

  const go = (path: string) => {
    const response = NextResponse.redirect(
      new URL(path, req.url)
    );

    response.headers.set(
      "Cache-Control",
      "no-store"
    );

    return response;
  };

  /* ---------------------------------------------------
     1. API ROUTES

     API authentication is handled by the backend
     authentication and permission guards.
  --------------------------------------------------- */

  if (matchesRoute(pathname, "/api")) {
    return NextResponse.next();
  }

  /* ---------------------------------------------------
     2. PUBLIC MARKETING PAGES

     Never force authentication or token refresh
     on public marketing pages.
  --------------------------------------------------- */

  const isMarketing =
    PUBLIC_EXACT.includes(pathname) ||
    MARKETING.some((route) =>
      matchesRoute(pathname, route)
    );

  if (isMarketing) {
    return NextResponse.next();
  }

  /* ---------------------------------------------------
     3. PUBLIC AUTHENTICATION ROUTES

     The refresh page must always remain accessible.
     This prevents recursive refresh redirects.
  --------------------------------------------------- */

  const isPublicAuth = PUBLIC_AUTH.some(
    (route) => matchesRoute(pathname, route)
  );

  if (isPublicAuth) {
    return NextResponse.next();
  }

  /* ---------------------------------------------------
     4. INSPECT ACCESS TOKEN
  --------------------------------------------------- */

  const raw = req.cookies.get(
    COOKIE.access
  )?.value;

  const token = raw
    ? await inspectAccess(raw)
    : { state: "invalid" as const };

  const signedIn =
    token.state === "valid";

  /* ---------------------------------------------------
     5. LOGIN AND REGISTER

     Valid session:
       Redirect to the root page.

     Invalid or expired session:
       Allow login or registration.

     Never force refresh on these pages.
  --------------------------------------------------- */

  const isAuthEntry = AUTH_ENTRY.some(
    (route) => matchesRoute(pathname, route)
  );

  if (isAuthEntry) {
    if (signedIn) {
      return go("/");
    }

    return NextResponse.next();
  }

  /* ---------------------------------------------------
     6. VALID ACCESS TOKEN

     Allow protected workspace and setup pages.

     Actual workspace membership and role permissions
     must still be checked by server-side guards.
  --------------------------------------------------- */

  if (signedIn) {
    return NextResponse.next();
  }

  /* ---------------------------------------------------
     7. EXPIRED ACCESS TOKEN

     Attempt session renewal only for protected pages.

     The refresh cookie is scoped to /api/auth,
     so the proxy does not attempt to read it.
  --------------------------------------------------- */

  if (token.state === "expired") {
    const next = pathname + search;

    return go(
      `/auth/refresh?next=${encodeURIComponent(next)}`
    );
  }

  /* ---------------------------------------------------
     8. UNAUTHENTICATED SETUP ROUTES
  --------------------------------------------------- */

  if (SIGNED_IN_SETUP.includes(pathname)) {
    return go("/auth/login");
  }

  /* ---------------------------------------------------
     9. INVALID OR MISSING SESSION

     Redirect to login.
  --------------------------------------------------- */

  return go("/auth/login");
}

/* =====================================================
   MATCHER

   Exclude API routes and static assets.
===================================================== */

export const config = {
  matcher: [
    "/((?!api/|_next/static|_next/image|favicon.ico|.*\\.(?:jpg|jpeg|png|gif|svg|webp|ico|mp4|webm|mov|mp3|css|js|map|woff|woff2|ttf|otf|avif)$).*)",
  ],
};
