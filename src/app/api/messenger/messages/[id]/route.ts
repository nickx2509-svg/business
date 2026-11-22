import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { deleteMessage, editMessage } from "../../../../../lib/messenger/messages.service";

type Ctx = { params: Promise<{ id: string }> };
export const PATCH = api<Ctx>(async (req, ctx) => ok(await editMessage(await gate(req), (await ctx.params).id, (await readBody(req)).text)));
export const DELETE = api<Ctx>(async (req, ctx) => ok(await deleteMessage(await gate(req), (await ctx.params).id)));