import { ok } from "../../../../../../lib/auth/auth.errors";
import { api } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { leaveConversation } from "../../../../../../lib/messenger/conversations.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => ok(await leaveConversation(await gate(req), (await ctx.params).id)));