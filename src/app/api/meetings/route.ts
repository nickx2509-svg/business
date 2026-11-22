import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createMeeting, listMeetings } from "../../../lib/meetings/meetings.service";


export const GET = api(async (req) => ok(await listMeetings(await gate(req))));
export const POST = api(async (req) => ok(await createMeeting(await gate(req), await readBody(req)), 201));