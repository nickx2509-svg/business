import { ok } from "../../../../../lib/auth/auth.errors";
import { api } from "../../../../../lib/auth/auth.http";
import { gate } from "../../../../../lib/auth/gate";
import { uploadProjectFile } from "../../../../../lib/projects/files.service";


export const POST = api<{ params: Promise<{ id: string }> }>(async (req, ctx) => {
  const me = await gate(req);
  return ok(await uploadProjectFile(me, (await ctx.params).id, await req.formData()), 201);
});