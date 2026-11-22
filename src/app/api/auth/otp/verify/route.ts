import { api, readBody } from "../../../../../lib/auth/auth.http";
import { verifyOtp } from "../../../../../lib/auth/auth.service";
import { parsePurpose } from "../../../../../lib/auth/auth.validation";
import { getClient, openSession, sessionResponse } from "../../../../../lib/auth/session.service";

export const POST = api(async (req) => {
  const b = await readBody(req);
  const client = getClient(req, b.deviceName);
  const purpose = parsePurpose(b.purpose, ["LOGIN", "VERIFY_EMAIL"]) as "LOGIN" | "VERIFY_EMAIL";
  const userId = await verifyOtp(b, purpose, client);
  return sessionResponse(req, await openSession(userId, client));
});