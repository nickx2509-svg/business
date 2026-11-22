import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { getLayout ,saveLayout,resetLayout} from "../../../../lib/home/layout.service";


export const GET = api(async (req) => ok(await getLayout(await gate(req))));
export const PUT = api(async (req) => ok(await saveLayout(await gate(req), await readBody(req))));
export const DELETE = api(async (req) => ok(await resetLayout(await gate(req))));