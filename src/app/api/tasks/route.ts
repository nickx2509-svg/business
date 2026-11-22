import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createTask, listTasks } from "../../../lib/tasks/tasks.service";


export const GET = api(async (req) => ok(await listTasks(await gate(req), req.nextUrl.searchParams)));
export const POST = api(async (req) => ok(await createTask(await gate(req), await readBody(req)), 201));