import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../db";
import { APP_URL, COOKIE } from "./auth.constants";
import { AuthError, fail } from "./auth.errors";
import { isMobile } from "./session.service";

/* Browser requests must come from our own site. Cross-site posts are refused. */
function guardOrigin(req: NextRequest) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method) || isMobile(req)) return;
  const origin = req.headers.get("origin");
  const allowed = new Set([new URL(APP_URL).origin, req.nextUrl.origin]);
  if (!origin || !allowed.has(origin)) throw new AuthError(403, "BAD_ORIGIN", "This request was blocked for your safety.");
}

/* Double-submit token for cookie-authenticated changes */
export function requireCsrf(req: NextRequest) {
  if (isMobile(req)) return;
  const c = req.cookies.get(COOKIE.csrf)?.value ?? "";
  const h = req.headers.get("x-csrf-token") ?? "";
  if (!c || c.length !== h.length || !crypto.timingSafeEqual(Buffer.from(c), Buffer.from(h))) {
    throw new AuthError(403, "CSRF_FAILED", "Security check failed. Refresh the page and try again.");
  }
}

export async function readBody(req: NextRequest): Promise<Record<string, unknown>> {
  const b = await req.json().catch(() => null);
  return b && typeof b === "object" ? (b as Record<string, unknown>) : {};
}

type Handler<C> = (req: NextRequest, ctx: C) => Promise<NextResponse>;
export function api<C = unknown>(fn: Handler<C>) {
  return async (req: NextRequest, ctx: C) => {
    try {
      await connectDB();
      guardOrigin(req);
      return await fn(req, ctx);
    } catch (e) {
      return fail(e);
    }
  };
}