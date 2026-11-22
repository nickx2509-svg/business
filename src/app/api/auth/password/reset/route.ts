import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { resetPassword } from "../../../../../lib/auth/auth.service";
import { getClient } from "../../../../../lib/auth/session.service";


export const POST = api(async (req) => ok(await resetPassword(await readBody(req), getClient(req))));