import { NextResponse } from "next/server";
import { api, readBody, requireCsrf } from "../../../../../lib/auth/auth.http";
import { getClient, isMobile, rotateSession, setWebCookies } from "../../../../../lib/auth/session.service";
import { ACCESS_TTL_S, COOKIE } from "../../../../../lib/auth/auth.constants";

export const POST = api(async (req) => {
  const body = await readBody(req);
  const mobile = isMobile(req);
  if (!mobile) requireCsrf(req);
  const token = mobile ? body.refreshToken : req.cookies.get(COOKIE.refresh)?.value;
  const t = await rotateSession(token, getClient(req, body.deviceName));

  const data = mobile ? { accessToken: t.access, refreshToken: t.refresh, expiresIn: ACCESS_TTL_S } : { refreshed: true };
  const res = NextResponse.json({ success: true, data });
  if (!mobile) setWebCookies(res, t);
  return res;
});