import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { readAll } from "../../../../lib/inbox/inbox.service";

export const POST = api(async (req) => ok(await readAll(await gate(req))));