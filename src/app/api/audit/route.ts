import { listAudit } from "../../../lib/audit/audit.service";
import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";

export const GET = api(async (req) => ok(await listAudit(await gate(req, ["ADMIN"]), req.nextUrl.searchParams)));