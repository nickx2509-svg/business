import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { exportHistory } from "../../../../lib/reports/reports.service";


export const GET = api(async (req) => ok(await exportHistory(await gate(req))));