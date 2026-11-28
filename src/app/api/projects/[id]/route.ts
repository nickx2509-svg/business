import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { deleteProject, pinnedIds } from "../../../../lib/projects/pins.service";
import { projectDetail,updateProject,archiveProject } from "../../../../lib/projects/projects.service";

type Ctx = { params: Promise<{ id: string }> };

export const GET = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const id = (await ctx.params).id;
  const [d, pins] = await Promise.all([projectDetail(me, id), pinnedIds(me)]);
  return ok({ ...d, project: { ...d.project, pinned: pins.includes(id) } });
});
export const PATCH = api<Ctx>(async (req, ctx) => ok(await updateProject(await gate(req, ["ADMIN", "MANAGER"]), (await ctx.params).id, await readBody(req))));
export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);
  const id = (await ctx.params).id;
  return ok(req.nextUrl.searchParams.get("permanent") === "1" ? await deleteProject(me, id) : await archiveProject(me, id));
});