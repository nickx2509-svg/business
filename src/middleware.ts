import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const publicRoute = [
    "/login",
    "/register",
    "/accept-invite",
    "/api/accept-invite",
  ];
  if (publicRoute.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }
  // protection of dashboard
  if (pathname.startsWith("/dashboard") || pathname.startsWith("/api")) {
    const token = await getToken({
      req,
      secret: process.env.AUTH_SECRET,
    });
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
  matcher: ["/dashboard/:path*", "/api/:path"],
};
