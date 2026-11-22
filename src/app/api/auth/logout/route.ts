import { NextResponse } from "next/server";
import { api, readBody, requireCsrf } from "../../../../lib/auth/auth.http";
import { clearWebCookies, isMobile, revokeByRefreshToken } from "../../../../lib/auth/session.service";
import { COOKIE } from "../../../../lib/auth/auth.constants";


/* Works even when the access token has expired: it needs only the refresh token */
export const POST = api(async (req) => {
  const mobile = isMobile(req);
  if (!mobile) requireCsrf(req);
  const body = await readBody(req);
  await revokeByRefreshToken(mobile ? body.refreshToken : req.cookies.get(COOKIE.refresh)?.value);
  const res = NextResponse.json({ success: true, data: { loggedOut: true } });
  if (!mobile) clearWebCookies(res);
  return res;
});