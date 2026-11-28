import { NextResponse } from "next/server";

import {
  api,
  readBody,
  requireCsrf,
} from "../../../../../lib/auth/auth.http";

import {
  getClient,
  isMobile,
  rotateSession,
  setWebCookies,
  clearWebCookies,
} from "../../../../../lib/auth/session.service";

import {
  ACCESS_TTL_S,
  COOKIE,
} from "../../../../../lib/auth/auth.constants";

import {
  AuthError,
} from "../../../../../lib/auth/auth.errors";

export const POST = api(async (req) => {
  const body = await readBody(req);
  const mobile = isMobile(req);

  if (!mobile) {
    requireCsrf(req);
  }

  const token = mobile
    ? body.refreshToken
    : req.cookies.get(COOKIE.refresh)?.value;

  try {
    const t = await rotateSession(
      token,
      getClient(req, body.deviceName)
    );

    const data = mobile
      ? {
          accessToken: t.access,
          refreshToken: t.refresh,
          expiresIn: ACCESS_TTL_S,
        }
      : {
          refreshed: true,
        };

    const res = NextResponse.json({
      success: true,
      data,
    });

    res.headers.set("Cache-Control", "no-store");

    if (!mobile) {
      setWebCookies(res, t);
    }

    return res;
  } catch (error) {
    if (
      !mobile &&
      error instanceof AuthError &&
      error.status === 401
    ) {
      const res = NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_REFRESH",
            message:
              "Your session has ended. Please sign in again.",
          },
        },
        { status: 401 }
      );

      clearWebCookies(res);

      res.headers.set(
        "Cache-Control",
        "no-store"
      );

      return res;
    }

    throw error;
  }
});