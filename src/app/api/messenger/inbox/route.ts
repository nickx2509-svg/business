import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { inbox } from "../../../../lib/messenger/inbox.service";

export const GET = api(async (req) => ok(await inbox(await gate(req))));