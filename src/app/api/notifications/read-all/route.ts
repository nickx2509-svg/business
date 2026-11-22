import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { markAllRead } from "../../../../lib/notifications/notifications.service";

export const POST = api(async (req) => ok(await markAllRead(await gate(req), await readBody(req))));