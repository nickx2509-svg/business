import { listChats } from "../../../../lib/ai/chats.service";
import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";


export const GET = api(async (req) => ok(await listChats(await gate(req), req.nextUrl.searchParams.get("q") ?? "")));