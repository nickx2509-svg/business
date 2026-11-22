import { NextResponse } from "next/server";
import { api, requireCsrf } from "../../../../lib/auth/auth.http";
import { authenticate, clearWebCookies, isMobile, revokeAll } from "../../../../lib/auth/session.service";


export const POST = api(async (req) => {
  requireCsrf(req);
  const me = await authenticate(req);
  await revokeAll(me.userId);
  const res = NextResponse.json({ success: true, data: { loggedOut: true } });
  if (!isMobile(req)) clearWebCookies(res);
  return res;
});