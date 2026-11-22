import { ok } from "../../../../../lib/auth/auth.errors";
import { api } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { renewInvite } from "../../../../../lib/invites/invites.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await renewInvite(me, req.nextUrl.origin, (await ctx.params).id));
});