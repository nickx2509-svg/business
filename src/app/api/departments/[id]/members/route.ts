import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { addPerson } from "../../../../../lib/departments/departments.services";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await addPerson(me, (await ctx.params).id, (await readBody(req)).userId));
});