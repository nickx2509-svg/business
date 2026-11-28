import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { changeStatus } from "../../../../../lib/projects/status.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, c) => ok(await changeStatus(await gate(req), (await c.params).id, await readBody(req))));