import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { previewReport } from "../../../../lib/reports/reports.service";


export const POST = api(async (req) => ok(await previewReport(await gate(req), await readBody(req))));