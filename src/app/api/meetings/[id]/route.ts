import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { cancelMeeting, meetingDetail, updateMeeting } from "../../../../lib/meetings/meetings.service";


type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await meetingDetail(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => ok(await updateMeeting(await gate(req), (await ctx.params).id, await readBody(req))));
export const DELETE = api<Ctx>(async (req, ctx) => ok(await cancelMeeting(await gate(req), (await ctx.params).id)));