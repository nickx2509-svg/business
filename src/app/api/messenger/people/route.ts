import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { chatPeople } from "../../../../lib/messenger/conversations.service";

export const GET = api(async (req) => ok(await chatPeople(await gate(req))));