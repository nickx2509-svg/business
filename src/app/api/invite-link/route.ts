import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createInvites, listInvites } from "../../../lib/invites/invites.service";


export const GET = api(async (req) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok({ invites: await listInvites(me) });
});

export const POST = api(async (req) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await createInvites(me, req.nextUrl.origin, await readBody(req)), 201);
});