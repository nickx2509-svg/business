import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { conversationDetail, deleteConversation, updateConversation } from "../../../../../lib/messenger/conversations.service";


type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await conversationDetail(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => ok(await updateConversation(await gate(req), (await ctx.params).id, await readBody(req))));
export const DELETE = api<Ctx>(async (req, ctx) => ok(await deleteConversation(await gate(req), (await ctx.params).id)));