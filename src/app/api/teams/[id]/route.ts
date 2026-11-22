import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { archiveTeam, teamDetail, updateTeam } from "../../../../lib/teams/teams.service";


type Ctx = { params: Promise<{ id: string }> };

export const GET = api<Ctx>(async (req, ctx) => ok(await teamDetail(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await updateTeam(me, (await ctx.params).id, await readBody(req)));
});
export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);
  return ok(await archiveTeam(me, (await ctx.params).id));
});