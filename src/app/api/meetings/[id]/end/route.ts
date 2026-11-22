import { ok } from "../../../../../lib/auth/auth.errors";
import { api } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { endMeeting } from "../../../../../lib/meetings/meetings.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => ok(await endMeeting(await gate(req), (await ctx.params).id)));