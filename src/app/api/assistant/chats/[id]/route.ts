import { getChat,renameChat,deleteChat } from "../../../../../lib/ai/chats.service";
import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";

type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await getChat(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => ok(await renameChat(await gate(req), (await ctx.params).id, (await readBody(req)).title)));
export const DELETE = api<Ctx>(async (req, ctx) => ok(await deleteChat(await gate(req), (await ctx.params).id)));