import { ok } from "../../../../../../../../lib/auth/auth.errors";
import { api } from "../../../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../../../lib/auth/gate";
import { removeTeamMember } from "../../../../../../../../lib/departments/departments.services";


export const DELETE = api<{ params: Promise<{ id: string; teamId: string; userId: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  const { id, teamId, userId } = await ctx.params;
  return ok(await removeTeamMember(me, id, teamId, userId));
});