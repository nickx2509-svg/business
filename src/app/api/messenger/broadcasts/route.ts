import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { postBroadcast } from "../../../../lib/messenger/messages.service";


export const POST = api(async (req) => {
  const message = await postBroadcast(await gate(req), await readBody(req));
  return ok({ message, convId: message.convId }, 201);
});