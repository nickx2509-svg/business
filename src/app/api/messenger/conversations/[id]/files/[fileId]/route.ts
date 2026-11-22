import { api } from "../../../../../../../lib/auth/auth.http";
import { gate } from "../../../../../../../lib/auth/gate";
import { downloadFile } from "../../../../../../../lib/messenger/messages.service";


export const GET = api<{ params: Promise<{ id: string; fileId: string }> }>(async (req, ctx) => {
  const me = await gate(req);
  const { id, fileId } = await ctx.params;
  return downloadFile(me, id, fileId);
});