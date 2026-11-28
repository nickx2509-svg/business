import { ok } from "../../../../../lib/auth/auth.errors";
import { api } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { resendInvite } from "../../../../../lib/invites/invites.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, c) => ok(await resendInvite(await gate(req, ["ADMIN", "MANAGER"]), (await c.params).id)));