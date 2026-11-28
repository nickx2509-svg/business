
import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { register } from "../../../../lib/auth/auth.service";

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

  const result = await register(
    body,
    client
  );

  // Development registration without OTP.

  if (result.userId) {
    const session = await openSession(
      result.userId,
      client
    );

    return sessionResponse(
      req,
      session,
      201
    );
  }

  // Normal registration with email verification.

  return ok({
    email: result.email,
    needsVerification: true,
  });
});
