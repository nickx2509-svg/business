import { ok } from "../../../../../lib/auth/auth.errors";
import { api } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { roleImpact } from "../../../../../lib/people/people.service";


export const GET = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);
  return ok(await roleImpact(me, (await ctx.params).id, req.nextUrl.searchParams.get("role") ?? ""));
});