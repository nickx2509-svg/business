import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { lookupCode } from "../../../../lib/meetings/meetings.service";


export const GET = api(async (req) => ok(await lookupCode(await gate(req), req.nextUrl.searchParams.get("code") ?? "")));