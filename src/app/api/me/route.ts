import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { getMe, updateProfile } from "../../../lib/me/me.service";

export const GET = api(async (req) => ok(await getMe(await gate(req))));
export const PATCH = api(async (req) => ok(await updateProfile(await gate(req), await readBody(req))));