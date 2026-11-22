import { ok } from "../../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { listMessages, sendMessage } from "../../../../../../lib/messenger/messages.service";

type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await listMessages(await gate(req), (await ctx.params).id, req.nextUrl.searchParams)));
export const POST = api<Ctx>(async (req, ctx) => ok(await sendMessage(await gate(req), (await ctx.params).id, await readBody(req)), 201));