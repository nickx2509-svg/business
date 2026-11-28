import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";
import AuthSession from "../../model/authSession.model";
import User from "../../model/user.model";
import Membership from "../../model/membership.model";
import Company from "../../model/company.model";
import { ACCESS_TTL_S, COOKIE, REFRESH_MAX_S, REFRESH_TTL_S, ROTATE_GRACE_MS, SECURE } from "./auth.constants";
import { AuthError } from "./auth.errors";
import { hashToken, inspectAccess, newRefreshToken, signAccess } from "./token.service";
import type { ClientInfo, Identity, Issued, Role, Workspace } from "./auth.types";

/* ---------------- request helpers ---------------- */
export const isMobile = (req: NextRequest) => req.headers.get("x-argus-client") === "mobile";

function describeUa(ua: string) {
  const browser = /Edg\//.test(ua) ? "Edge" : /Chrome\//.test(ua) ? "Chrome" : /Firefox\//.test(ua) ? "Firefox" : /Safari\//.test(ua) ? "Safari" : "Browser";
  const os = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS/.test(ua) ? "macOS" : /Linux/.test(ua) ? "Linux" : "";
  return os ? `${browser} on ${os}` : browser;
}

export function getClient(req: NextRequest, deviceName?: unknown): ClientInfo {
  const ua = (req.headers.get("user-agent") ?? "").slice(0, 200);
  return {
    platform: isMobile(req) ? "mobile" : "web",
    deviceName: typeof deviceName === "string" && deviceName.trim() ? deviceName.trim().slice(0, 60) : describeUa(ua),
    ip: req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown",
    ua,
  };
}

/* ---------------- cookies (web) ---------------- */
export function setWebCookies(res: NextResponse, t: { access: string; refresh: string }) {
  const base = { secure: SECURE, sameSite: "lax" as const, maxAge: REFRESH_TTL_S };
  // The cookie outlives the 15-minute token inside it, so the proxy can tell "expired" from "signed out"
  res.cookies.set(COOKIE.access, t.access, { ...base, httpOnly: true, path: "/" });
  res.cookies.set(COOKIE.refresh, t.refresh, { ...base, httpOnly: true, path: "/api/auth" });
  res.cookies.set(COOKIE.csrf, crypto.randomBytes(24).toString("base64url"), { ...base, httpOnly: false, path: "/" });
}

export function clearWebCookies(res: NextResponse) {
  res.cookies.set(COOKIE.access, "", { path: "/", maxAge: 0 });
  res.cookies.set(COOKIE.refresh, "", { path: "/api/auth", maxAge: 0 });
  res.cookies.set(COOKIE.csrf, "", { path: "/", maxAge: 0 });
}

/* ---------------- create, rotate, revoke ---------------- */
type Family = { familyId?: Types.ObjectId; familyStartedAt?: Date; activeCompanyId?: Types.ObjectId | null };

async function createSession(userId: string | Types.ObjectId, client: ClientInfo, fam: Family = {}): Promise<Issued> {
  const refresh = newRefreshToken();
  const startedAt = fam.familyStartedAt ?? new Date();
  const expires = Math.min(Date.now() + REFRESH_TTL_S * 1000, startedAt.getTime() + REFRESH_MAX_S * 1000);
  const doc = await AuthSession.create({
    userId,
    refreshTokenHash: hashToken(refresh),
    familyId: fam.familyId ?? new Types.ObjectId(),
    familyStartedAt: startedAt,
    deviceName: client.deviceName,
    deviceType: client.platform,
    ip: client.ip,
    userAgent: client.ua,
    activeCompanyId: fam.activeCompanyId ?? null,
    expiresAt: new Date(expires),
  });
  const sid = String(doc._id);
  return { access: await signAccess(String(userId), sid), refresh, sid };
}

const revokeFamily = (familyId: Types.ObjectId) =>
  AuthSession.updateMany({ familyId, revokedAt: null }, { $set: { revokedAt: new Date() } });

export async function rotateSession(token: unknown, client: ClientInfo): Promise<Issued & { userId: string }> {
  const bad = () => new AuthError(401, "INVALID_REFRESH", "Your session has ended. Please sign in again.");
  if (typeof token !== "string" || token.length < 20 || token.length > 200) throw bad();

  const doc = await AuthSession.findOne({ refreshTokenHash: hashToken(token) });
  if (!doc || doc.revokedAt || doc.expiresAt <= new Date()) throw bad();
if (doc.rotatedAt) {
  const elapsed =
    Date.now() - doc.rotatedAt.getTime();

  // Another request recently rotated this token.
  // Do not clear cookies or revoke the session.
  if (elapsed <= ROTATE_GRACE_MS) {
    throw new AuthError(
      409,
      "REFRESH_CONFLICT",
      "Another request is refreshing your session."
    );
  }

  // Token reuse outside the grace period.
  await revokeFamily(doc.familyId);

  console.warn(
    "[auth] refresh token reuse detected for user",
    String(doc.userId)
  );

  throw bad();
}

  const claimed = await AuthSession.findOneAndUpdate({ _id: doc._id, rotatedAt: null, revokedAt: null }, { $set: { rotatedAt: new Date() } });
if (!claimed) {
  throw new AuthError(
    409,
    "REFRESH_CONFLICT",
    "Another request is refreshing your session."
  );
}
  const user = await User.findById(doc.userId).select("status emailVerifiedAt").lean<{ status?: string; emailVerifiedAt?: Date | null }>();
  if (!user || user.status === "DISABLED" || !user.emailVerifiedAt) {
    await revokeFamily(doc.familyId);
    throw new AuthError(403, "ACCOUNT_DISABLED", "This account cannot be used.");
  }

  const issued = await createSession(doc.userId, { ...client, deviceName: doc.deviceName }, {
    familyId: doc.familyId, familyStartedAt: doc.familyStartedAt, activeCompanyId: doc.activeCompanyId,
  });
  return { ...issued, userId: String(doc.userId) };
}

export async function revokeByRefreshToken(token: unknown) {
  if (typeof token !== "string") return;
  const doc = await AuthSession.findOne({ refreshTokenHash: hashToken(token) }).select("familyId");
  if (doc) await revokeFamily(doc.familyId);
}

export async function revokeDevice(userId: string, sessionId: string) {
  if (!Types.ObjectId.isValid(sessionId)) throw new AuthError(404, "NOT_FOUND", "Device not found.");
  const doc = await AuthSession.findOne({ _id: sessionId, userId }).select("familyId");
  if (!doc) throw new AuthError(404, "NOT_FOUND", "Device not found.");
  await revokeFamily(doc.familyId);
}

export async function revokeAll(userId: string, keepSid?: string) {
  const keep = keepSid ? await AuthSession.findById(keepSid).select("familyId") : null;
  await AuthSession.updateMany(
    { userId, revokedAt: null, ...(keep ? { familyId: { $ne: keep.familyId } } : {}) },
    { $set: { revokedAt: new Date() } },
  );
}

export async function listDevices(userId: string, currentSid: string) {
  const current = await AuthSession.findById(currentSid).select("familyId").lean<{ familyId: Types.ObjectId }>();
  const rows = await AuthSession.find({ userId, revokedAt: null, rotatedAt: null, expiresAt: { $gt: new Date() } })
    .sort({ lastUsedAt: -1 })
    .select("deviceName deviceType ip createdAt lastUsedAt familyId")
    .lean<{ _id: Types.ObjectId; deviceName: string; deviceType: string; ip: string; createdAt: Date; lastUsedAt: Date; familyId: Types.ObjectId }[]>();
  return rows.map((r) => ({
    id: String(r._id), deviceName: r.deviceName, deviceType: r.deviceType, ip: r.ip,
    signedInAt: r.createdAt, lastActiveAt: r.lastUsedAt, current: !!current && String(r.familyId) === String(current.familyId),
  }));
}

export const setActiveCompany = (sid: string, companyId: string | Types.ObjectId) =>
  AuthSession.updateOne({ _id: sid }, { $set: { activeCompanyId: companyId } });

/* ---------------- workspaces ---------------- */
export async function listWorkspaces(userId: string): Promise<Workspace[]> {
  const ms = await Membership.find({ userId, status: "ACTIVE" }).select("companyId role").lean<{ companyId: Types.ObjectId; role: Role }[]>();
  if (ms.length === 0) return [];
  const cs = await Company.find({ _id: { $in: ms.map((m) => m.companyId) } }).select("name slug").lean<{ _id: Types.ObjectId; name: string; slug: string }[]>();
  return ms
    .map((m) => {
      const c = cs.find((x) => String(x._id) === String(m.companyId));
      return c ? { companyId: String(m.companyId), slug: c.slug, name: c.name, role: m.role } : null;
    })
    .filter((x): x is Workspace => !!x && !!x.slug);
}

/* Where should this person land after signing in? Decided on the server, from the database. */
export async function resolveNext(userId: string, sid: string, workspaces?: Workspace[]) {
  const ws = workspaces ?? (await listWorkspaces(userId));
  if (ws.length === 0) return "/auth/onboarding";
  if (ws.length === 1) {
    await setActiveCompany(sid, ws[0].companyId);
    return `/${ws[0].slug}`;
  }
  return "/auth/workspaces";
}

/* ---------------- identity (used by every protected request) ---------------- */
export async function identityFromToken(token?: string | null): Promise<Identity | null> {
  if (!token) return null;
  const t = await inspectAccess(token);
  if (t.state !== "valid" || !Types.ObjectId.isValid(t.sid) || !Types.ObjectId.isValid(t.userId)) return null;

  const s = await AuthSession.findById(t.sid).select("userId activeCompanyId revokedAt expiresAt").lean<{
    _id: Types.ObjectId; userId: Types.ObjectId; activeCompanyId?: Types.ObjectId | null; revokedAt?: Date | null; expiresAt: Date;
  }>();
  if (!s || s.revokedAt || s.expiresAt <= new Date() || String(s.userId) !== t.userId) return null;

  const u = await User.findById(t.userId).select("name email status emailVerifiedAt").lean<{ name: string; email: string; status?: string; emailVerifiedAt?: Date | null }>();
  if (!u || u.status === "DISABLED" || !u.emailVerifiedAt) return null; // account state is rechecked on every request

  const ms = await Membership.find({ userId: t.userId, status: "ACTIVE" }).select("companyId role").lean<{ companyId: Types.ObjectId; role: Role }[]>();
  let active = s.activeCompanyId ? ms.find((m) => String(m.companyId) === String(s.activeCompanyId)) : undefined;
  if (!active && ms.length === 1) {
    active = ms[0];
    await setActiveCompany(String(s._id), active.companyId);
  }

  return {
    userId: t.userId, sid: String(s._id), name: u.name, email: u.email, status: u.status ?? "ACTIVE",
    companyId: active ? String(active.companyId) : null, role: active ? active.role : null,
  };
}

/* Web reads the cookie only. Mobile reads the Bearer header only. A cookie can never authenticate a "mobile" request. */
export function tokenFromRequest(req: NextRequest) {
  if (isMobile(req)) {
    const h = req.headers.get("authorization") ?? "";
    return h.startsWith("Bearer ") ? h.slice(7) : null;
  }
  return req.cookies.get(COOKIE.access)?.value ?? null;
}

export async function authenticate(req: NextRequest): Promise<Identity> {
  const id = await identityFromToken(tokenFromRequest(req));
  if (!id) throw new AuthError(401, "UNAUTHENTICATED", "Please sign in.");
  AuthSession.updateOne({ _id: id.sid }, { $set: { lastUsedAt: new Date() } }).catch(() => undefined);
  return id;
}

/* ---------------- opening a session and answering ---------------- */
export async function openSession(userId: string, client: ClientInfo) {
  const user = await User.findByIdAndUpdate(userId, { $set: { lastLoginAt: new Date() } }, { new: true }).select("name email").lean<{ _id: Types.ObjectId; name: string; email: string }>();
  if (!user) throw new AuthError(401, "INVALID_CREDENTIALS", "Unable to sign in with these credentials.");
  const issued = await createSession(userId, client);
  const workspaces = await listWorkspaces(userId);
  const next = await resolveNext(userId, issued.sid, workspaces);
  return { issued, next, workspaces, user: { id: String(user._id), name: user.name, email: user.email } };
}

export type Opened = Awaited<ReturnType<typeof openSession>>;

/* Web gets cookies. Mobile gets tokens in the body (stored in SecureStore, never cookies). */
export function sessionResponse(req: NextRequest, s: Opened, status = 200) {
  const body: Record<string, unknown> = { user: s.user, next: s.next, workspaces: s.workspaces };
  if (isMobile(req)) {
    body.accessToken = s.issued.access;
    body.refreshToken = s.issued.refresh;
    body.expiresIn = ACCESS_TTL_S;
  }
  const res = NextResponse.json({ success: true, data: body }, { status });
  if (!isMobile(req)) setWebCookies(res, s.issued);
  return res;
}