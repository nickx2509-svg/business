import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody, requireCsrf } from "../../../../../lib/auth/auth.http";
import { changePassword } from "../../../../../lib/auth/auth.service";
import { authenticate, getClient } from "../../../../../lib/auth/session.service";


export const PATCH = api(async (req) => {
  requireCsrf(req);
  const me = await authenticate(req);
  return ok(await changePassword(me.userId, me.sid, await readBody(req), getClient(req)));
});