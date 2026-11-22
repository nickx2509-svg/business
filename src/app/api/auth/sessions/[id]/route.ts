import { ok } from "../../../../../lib/auth/auth.errors";
import { api, requireCsrf } from "../../../../../lib/auth/auth.http";
import { authenticate, revokeDevice } from "../../../../../lib/auth/session.service";


export const DELETE = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  requireCsrf(req);
  const me = await authenticate(req);
  await revokeDevice(me.userId, (await ctx.params).id);
  return ok({ revoked: true });
});