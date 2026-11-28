import { ask } from "../../../../lib/ai/chats.service";
import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";


export const maxDuration = 90;
export const POST = api(async (req) => ok(await ask(await gate(req), await readBody(req))));