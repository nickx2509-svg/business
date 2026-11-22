import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { projectDetail,updateProject,archiveProject } from "../../../../lib/projects/projects.service";

type Ctx = { params: Promise<{ id: string }> };
export const GET = api<Ctx>(async (req, ctx) => ok(await projectDetail(await gate(req), (await ctx.params).id)));
export const PATCH = api<Ctx>(async (req, ctx) => ok(await updateProject(await gate(req, ["ADMIN", "MANAGER"]), (await ctx.params).id, await readBody(req))));
export const DELETE = api<Ctx>(async (req, ctx) => ok(await archiveProject(await gate(req, ["ADMIN"]), (await ctx.params).id)));