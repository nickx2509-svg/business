import { NextResponse } from "next/server";
import { api } from "../../../../lib/auth/auth.http";
import { AuthError } from "../../../../lib/auth/auth.errors";
import { authenticate } from "../../../../lib/auth/session.service";
import { limited } from "../../../../lib/rateLimit";
import Company from "../../../../model/company.model";
import { validateSlug, SLUG_MESSAGES } from "../../../../lib/slugRules";

async function suggestFree(base: string) {
  for (let i = 0; i < 5; i++) {
    const c = `${base.slice(0, 25)}-${Math.floor(1000 + Math.random() * 9000)}`;
    if (validateSlug(c)) continue;
    if (!(await Company.exists({ slug: c }))) return c;
  }
  return null;
}

export const GET = api(async (req) => {
  const me = await authenticate(req);
  if (limited(`slug:${me.userId}`, 30, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many checks.");

  const slug = (req.nextUrl.searchParams.get("slug") ?? "").trim().toLowerCase();
  const problem = validateSlug(slug);
  if (problem) return NextResponse.json({ available: false, reason: problem, message: SLUG_MESSAGES[problem] });

  if (await Company.exists({ slug })) {
    return NextResponse.json({ available: false, reason: "TAKEN", message: SLUG_MESSAGES.TAKEN, suggestion: await suggestFree(slug) });
  }
  return NextResponse.json({ available: true });
});