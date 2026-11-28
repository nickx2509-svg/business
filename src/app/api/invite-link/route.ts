import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { listInvites, sendInvites } from "../../../lib/invites/invites.service";

export const GET = api(async (req) => ok(await listInvites(await gate(req, ["ADMIN", "MANAGER"]))));
export const POST = api(async (req) => ok(await sendInvites(await gate(req, ["ADMIN", "MANAGER"]), await readBody(req)), 201));