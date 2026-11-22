import { ok } from "../../../../../../lib/auth/auth.errors";
import { api } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { removePerson } from "../../../../../../lib/departments/departments.services";


export const DELETE = api<{ params: Promise<{ id: string; userId: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  const { id, userId } = await ctx.params;
  return ok(await removePerson(me, id, userId));
});