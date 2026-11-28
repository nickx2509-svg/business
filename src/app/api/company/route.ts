// src/app/api/company/route.ts

import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { updateCompany } from "../../../lib/me/me.service";

export const PATCH = api(async (req) => ok(await updateCompany(await gate(req, ["ADMIN"]), await readBody(req))));