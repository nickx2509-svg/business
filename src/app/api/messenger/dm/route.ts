import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { openDm } from "../../../../lib/messenger/conversations.service";


export const POST = api(async (req) => ok(await openDm(await gate(req), (await readBody(req)).userId)));