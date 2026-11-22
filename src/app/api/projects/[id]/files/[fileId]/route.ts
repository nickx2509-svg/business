import { ok } from "../../../../../../lib/auth/auth.errors";
import { api } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { deleteProjectFile, downloadProjectFile } from "../../../../../../lib/projects/files.service";


type Ctx = { params: Promise<{ id: string; fileId: string }> };
export const GET = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const { id, fileId } = await ctx.params;
  return downloadProjectFile(me, id, fileId);
});
export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const { id, fileId } = await ctx.params;
  return ok(await deleteProjectFile(me, id, fileId));
});