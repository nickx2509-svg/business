import { AuthError, ok, tooMany } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import connectDB from "../../../lib/db";
import { clientIp, limited } from "../../../lib/rateLimit";
import leadModel from "../../../model/lead.model";

;

const clean = (v: unknown, n: number) => (typeof v === "string" ? v.replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n) : "");

export const POST = api(async (req) => {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(`lead:${ip}`, 5, 3_600_000)) throw new AuthError(429, "RATE_LIMITED", "Too many requests. Try again later.");
  const b = await readBody(req);
  const email = clean(b.email, 254).toLowerCase();
  if (clean(b.name, 80).length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new AuthError(400, "VALIDATION_ERROR", "Enter your name and a valid work email.");
  await connectDB();
  await leadModel.create({ name: clean(b.name, 80), email, company: clean(b.company, 100), size: clean(b.size, 20), message: clean(b.message, 2000) });
  return ok({ received: true }, 201);
});