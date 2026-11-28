import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { updateNotification } from "../../../../../lib/inbox/inbox.service";

type Ctx = {
  params: Promise<{ id: string }>;
};

export const PATCH = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const { id } = await ctx.params;

  const body = (await readBody(req)) as {
    action?: unknown;
  } | null;

  return ok(
    await updateNotification(me, id, body?.action)
  );
});