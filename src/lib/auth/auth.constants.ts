export const ACCESS_TTL_S = 15 * 60;              // access token life
export const REFRESH_TTL_S = 30 * 86400;          // sliding refresh life
export const REFRESH_MAX_S = 90 * 86400;          // absolute cap per device login
export const ROTATE_GRACE_MS = 10_000;            // two tabs refreshing at once is not "reuse"
export const OTP_TTL_MS = 10 * 60_000;
export const OTP_MAX_ATTEMPTS = 5;
export const OTP_RESEND_S = 60;
export const COOKIE = { access: "argus_at", refresh: "argus_rt", csrf: "argus_csrf", oauth: "argus_oauth" } as const;
export const SECURE = process.env.NODE_ENV === "production";
export const APP_URL = (process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000").replace(/\/$/, "");