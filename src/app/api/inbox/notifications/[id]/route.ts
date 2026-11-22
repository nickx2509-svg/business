import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { updateNotification } from "../../../../../lib/inbox/inbox.service";


export const PATCH = api<{ params: Promise<{ id: string }> }>(async (req, ctx) =>
  ok(await updateNotification(await gate(req), (await ctx.params).id, await readBody(req))));