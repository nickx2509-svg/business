import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { taskDetail, updateTask } from "../../../../lib/tasks/tasks.service";


type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await taskDetail(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => ok(await updateTask(await gate(req), (await ctx.params).id, await readBody(req))));