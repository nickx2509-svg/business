import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { addMilestone } from "../../../../../lib/projects/projects.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) =>
  ok(await addMilestone(await gate(req, ["ADMIN", "MANAGER"]), (await ctx.params).id, await readBody(req)), 201));