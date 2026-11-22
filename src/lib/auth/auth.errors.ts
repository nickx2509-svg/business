import { NextResponse } from "next/server";

export class AuthError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
    public retryAfter?: number,
  ) {
    super(message);
  }
}

export const tooMany = () =>
  new AuthError(429, "RATE_LIMITED", "Too many attempts. Please wait a few minutes and try again.");

export const ok = <T>(data: T, status = 200) => NextResponse.json({ success: true, data }, { status });

/* The only place errors become responses. Unknown errors never leak details. */
export function fail(err: unknown) {
  if (err instanceof AuthError) {
    const res = NextResponse.json(
      { success: false, error: { code: err.code, message: err.message, fields: err.fields ?? {}, retryAfter: err.retryAfter } },
      { status: err.status },
    );
    if (err.retryAfter) res.headers.set("Retry-After", String(err.retryAfter));
    return res;
  }
  console.error("[auth] unexpected error:", err instanceof Error ? err.message : "unknown");
const detail = process.env.NODE_ENV !== "production" && err instanceof Error ? ` (${err.message})` : "";
return NextResponse.json(
  { success: false, error: { code: "SERVER_ERROR", message: `Something went wrong. Please try again.${detail}`, fields: {} } },
  { status: 500 },
);
}