import { ok } from "../../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../../lib/auth/auth.http";
import { sendOtp } from "../../../../../lib/auth/auth.service";
import { parsePurpose } from "../../../../../lib/auth/auth.validation";


export const POST = api(async (req) => {
  const b = await readBody(req);
  return ok(await sendOtp(b.email, parsePurpose(b.purpose, ["LOGIN", "VERIFY_EMAIL"]) , getClient(req)));
});