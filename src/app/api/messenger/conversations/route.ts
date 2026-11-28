import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { createGroup } from "../../../../lib/messenger/conversations.service";
import { inbox } from "../../../../lib/messenger/inbox.service";

export const GET = api(async (req) => ok(await inbox(await gate(req))));
export const POST = api(async (req) => ok(await createGroup(await gate(req), await readBody(req)), 201));