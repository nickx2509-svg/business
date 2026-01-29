import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // ✅ Public routes
  const publicRoutes = [
    "/login",
    "/register",
    "/accept-invite",
    "/api/accept-invite",
  ];

  if (publicRoutes.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // 🚨 VERY IMPORTANT: Allow NextAuth APIs
  if (pathname.startsWith("/api/auth")) {
    return NextResponse.next();
  }

  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });

  // 🔹 Onboarding protection
  if (pathname.startsWith("/auth/onboarding")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token.companyId) {
      return NextResponse.redirect(new URL("/dashboard", req.url));
    }

    return NextResponse.next();
  }

  // 🔹 Dashboard & API protection
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/api")) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", req.url));
    }

    if (token.status === "DISABLED") {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/api/:path*", "/auth/onboarding"],
};
