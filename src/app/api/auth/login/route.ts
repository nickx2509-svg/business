import { ok } from "../../../../lib/auth/auth.errors";

import {
  api,
  readBody,
} from "../../../../lib/auth/auth.http";

import {
  loginPassword,
} from "../../../../lib/auth/auth.service";

import {
  getClient,
  openSession,
  sessionResponse,
} from "../../../../lib/auth/session.service";

export const POST = api(async (req) => {
  const body = await readBody(req);

  const client = getClient(
    req,
    body.deviceName
  );

  const result = await loginPassword(
    body,
    client
  );

  if ("needsVerification" in result) {
    return ok({
      needsVerification: true,
      email: result.email,
    });
  }

  const session = await openSession(
    result.userId,
    client
  );

  return sessionResponse(req, session);
});