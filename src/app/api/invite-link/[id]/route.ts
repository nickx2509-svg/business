import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { revokeInvite } from "../../../../lib/invites/invites.service";


export const DELETE = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await revokeInvite(me, (await ctx.params).id));
});