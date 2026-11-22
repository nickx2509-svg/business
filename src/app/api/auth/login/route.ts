
import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { loginPassword } from "../../../../lib/auth/auth.service";
import { getClient, openSession, sessionResponse } from "../../../../lib/auth/session.service";

export const POST = api(async (req) => {
  const body = await readBody(req);
  const client = getClient(req, body.deviceName);
  const r = await loginPassword(body, client);
  if ("needsVerification" in r) return ok({ needsVerification: true, email: r.email });
  return sessionResponse(req, await openSession(r.userId, client));
});