import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ===============================
  // 1️⃣ PUBLIC ROUTES
  // ===============================
  const publicRoutes = [
    "/auth/login",
    "/auth/register",
    "/auth/accept-invite",
    "/api/accept-invite",
  ];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // ===============================
  // 2️⃣ NEXTAUTH INTERNAL
  // ===============================
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  // ===============================
  // 3️⃣ ONBOARDING (PAGE + API)
  // ===============================
  if (
    pathname.startsWith("/auth/onboarding") ||
    pathname.startsWith("/api/onboarding")
  ) {
    const token = await getToken({
      req,
      secret: process.env.AUTH_SECRET,
    });

    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    // already has company → dashboard
    if (token.companyId) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    // allow onboarding
    return NextResponse.next();
  }

  // ===============================
  // 4️⃣ PROTECTED ROUTES
  // ===============================
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/api")) {
    const token = await getToken({
      req,
      secret: process.env.AUTH_SECRET,
    });

    if (!token) {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    if (token.status === "DISABLED") {
      return NextResponse.redirect(new URL("/auth/login", req.url));
    }

    // 🚨 must have active company
    if (!token.companyId) {
      return NextResponse.redirect(new URL("/auth/onboarding", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/auth/onboarding"],
};
