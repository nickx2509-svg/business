import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { setMemberStatus } from "../../../../../lib/people/people.service";


export const PATCH = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);
  return ok(await setMemberStatus(me, (await ctx.params).id, (await readBody(req)).status));
});