import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { api, readBody, requireCsrf } from "../../../lib/auth/auth.http";
import { AuthError } from "../../../lib/auth/auth.errors";
import { authenticate, setActiveCompany } from "../../../lib/auth/session.service";
import { limited } from "../../../lib/rateLimit";
import Company from "../../../model/company.model";
import Membership from "../../../model/membership.model";
import { slugify, validateSlug, SLUG_MESSAGES } from "../../../lib/slugRules";

const isDuplicate = (e: unknown) => (e as { code?: number })?.code === 11000;

const make = (name: string, slug: string, ownerId: string) =>
  Company.create({ name, slug, ownerId, plan: "FREE", status: "TRIAL", maxUsers: 3, maxManagers: 1 });

export const POST = api(async (req) => {
  requireCsrf(req);
  const me = await authenticate(req); // a signed-in person, no company needed yet
  if (limited(`onb:${me.userId}`, 10, 60_000)) throw new AuthError(429, "RATE_LIMITED", "Too many attempts. Wait a minute.");

  const body = await readBody(req);
  const name = typeof body.companyName === "string" ? body.companyName.trim() : "";
  const chosen = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";
  if (name.length < 2 || name.length > 60) throw new AuthError(400, "VALIDATION_ERROR", "Company name must be 2 to 60 characters.");

  // Stops a double click or a second tab from creating two companies
  if (await Membership.exists({ userId: me.userId, status: "ACTIVE" })) {
    throw new AuthError(409, "ALREADY_MEMBER", "You already belong to a workspace.");
  }

  let company: Awaited<ReturnType<typeof make>> | null = null;

  if (chosen) {
    const problem = validateSlug(chosen);
    if (problem) throw new AuthError(400, problem, SLUG_MESSAGES[problem]);
    try {
      company = await make(name, chosen, me.userId);
    } catch (e) {
      if (isDuplicate(e)) throw new AuthError(409, "TAKEN", SLUG_MESSAGES.TAKEN);
      throw e;
    }
  } else {
    let base = slugify(name);
    if (validateSlug(base)) base = `team-${randomBytes(3).toString("hex")}`;
    for (let i = 0; i < 5 && !company; i++) {
      const slug = i === 0 ? base : `${base.slice(0, 25)}-${Math.floor(1000 + Math.random() * 9000)}`;
      try {
        company = await make(name, slug, me.userId);
      } catch (e) {
        if (!isDuplicate(e)) throw e;
      }
    }
    if (!company) throw new AuthError(500, "SLUG_FAILED", "Could not create the workspace. Please try again.");
  }

  try {
    await Membership.create({ userId: me.userId, companyId: company._id, role: "ADMIN", status: "ACTIVE" });
  } catch (e) {
    await Company.deleteOne({ _id: company._id }); // no company without an admin
    throw e;
  }

  await setActiveCompany(me.sid, company._id); // the session now knows its workspace

  return NextResponse.json({ success: true, data: { companyId: String(company._id), slug: company.slug } }, { status: 201 });
});