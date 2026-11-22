import { SignJWT } from "jose"
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { AuthError } from "../../../../lib/auth/auth.errors";

export const POST = api(async (req) => {
  const me = await gate(req);
  const secret = process.env.REALTIME_TICKET_SECRET;
  if (!secret || secret.length < 32) throw new AuthError(503, "REALTIME", "Realtime is not configured.");
  const ticket = await new SignJWT({ companyId: me.companyId })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(me.userId)
    .setIssuer("argus")
    .setAudience("argus-realtime")
    .setIssuedAt()
    .setExpirationTime("60s")
    .sign(new TextEncoder().encode(secret));
  return ok({ ticket });
});