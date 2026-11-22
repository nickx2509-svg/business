import { ok } from "../../../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../../lib/auth/gate";
import { addTeamMember } from "../../../../../../../lib/departments/departments.services";


export const POST = api<{ params: Promise<{ id: string; teamId: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  const { id, teamId } = await ctx.params;
  return ok(await addTeamMember(me, id, teamId, (await readBody(req)).userId));
});