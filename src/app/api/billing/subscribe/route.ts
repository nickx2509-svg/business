import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { startSubscription } from "../../../../lib/billing/billing.service";


export const POST = api(async (req) => ok(await startSubscription(await gate(req, ["ADMIN"]), await readBody(req))));