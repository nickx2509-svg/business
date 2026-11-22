import { ok } from "../../../../../../lib/auth/auth.errors";
import { api } from "../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../lib/auth/gate";
import { deleteFile, downloadFile } from "../../../../../../lib/tasks/files.service";


type Ctx = { params: Promise<{ id: string; fileId: string }> };

export const GET = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const { id, fileId } = await ctx.params;
  return downloadFile(me, id, fileId);
});
export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req);
  const { id, fileId } = await ctx.params;
  return ok(await deleteFile(me, id, fileId));
});