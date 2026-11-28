import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { search } from "../../../lib/search/search.service";


export const GET = api(async (req) => ok(await search(await gate(req), req.nextUrl.searchParams.get("q") ?? "", req.nextUrl.searchParams.get("type") ?? "all")));