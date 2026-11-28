import { SignJWT } from "jose";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { AuthError, ok } from "../../../../lib/auth/auth.errors";

export const GET = api(async (req) => {
  const me = await gate(req);
  const secret = process.env.REALTIME_TICKET_SECRET;
  if (!secret || secret.length < 16) throw new AuthError(503, "REALTIME_NOT_CONFIGURED", "Live updates are not set up.");
const ticket = await new SignJWT({ cid: me.companyId }).setProtectedHeader({ alg: "HS256" }).setSubject(me.userId).setIssuer("argus").setAudience("argus-realtime").setIssuedAt().setExpirationTime("90s").sign(new TextEncoder().encode(secret));  return ok({ ticket });
});