import { ok } from "../../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { removeMilestone, updateMilestone } from "../../../../../../lib/projects/projects.service";


type Ctx = { params: Promise<{ id: string; mid: string }> };
export const PATCH = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  const { id, mid } = await ctx.params;
  return ok(await updateMilestone(me, id, mid, await readBody(req)));
});
export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  const { id, mid } = await ctx.params;
  return ok(await removeMilestone(me, id, mid));
});
