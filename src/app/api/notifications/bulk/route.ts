import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { bulkUpdate } from "../../../../lib/notifications/notifications.service";


export const POST = api(async (req) => ok(await bulkUpdate(await gate(req), await readBody(req))));