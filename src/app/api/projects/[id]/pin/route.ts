import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { setPin } from "../../../../../lib/projects/pins.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) =>
  ok(await setPin(await gate(req), (await ctx.params).id, (await readBody(req)).value)));