import { api } from "../../../../lib/auth/auth.http";
import { authenticate, listDevices } from "../../../../lib/auth/session.service";
import { ok } from "../../../../lib/auth/auth.errors";

export const GET = api(async (req) => {
  const me = await authenticate(req);
  return ok({ sessions: await listDevices(me.userId, me.sid) });
});