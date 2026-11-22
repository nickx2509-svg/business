import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { personDetail, updateMember } from "../../../../lib/people/people.service";

export const PATCH = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);      // the lock: only admins
  return ok(await updateMember(me, (await ctx.params).id, await readBody(req)));
});


export const GET = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req); // any member may open a profile
  return ok(await personDetail(me, (await ctx.params).id));
});