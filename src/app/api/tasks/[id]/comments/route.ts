import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { addComment } from "../../../../../lib/tasks/tasks.service";

;

export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) =>
  ok(await addComment(await gate(req), (await ctx.params).id, (await readBody(req)).text), 201));