import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { getInbox } from "../../../lib/inbox/inbox.service";


export const GET = api(async (req) => ok(await getInbox(await gate(req), req.nextUrl.searchParams.get("archived") === "1")));