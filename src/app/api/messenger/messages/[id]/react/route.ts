import { ok } from "../../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { toggleReaction } from "../../../../../../lib/messenger/messages.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) =>
  ok(await toggleReaction(await gate(req), (await ctx.params).id, (await readBody(req)).emoji)));