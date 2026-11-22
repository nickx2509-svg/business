import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { checkEmail } from "../../../../../lib/auth/auth.service";
import { getClient } from "../../../../../lib/auth/session.service";


export const POST = api(async (req) => ok(await checkEmail((await readBody(req)).email, getClient(req))));