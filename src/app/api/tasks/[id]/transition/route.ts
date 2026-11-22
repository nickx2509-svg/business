import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { transition } from "../../../../../lib/tasks/tasks.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req);
  const b = await readBody(req);
  return ok(await transition(me, (await ctx.params).id, b.action, b.note));
});