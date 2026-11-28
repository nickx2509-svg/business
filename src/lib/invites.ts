import crypto from "crypto";
import Company from "../model/company.model";
import Membership from "../model/membership.model";
import Invite from "../model/invite.model";
import { HttpError } from "./authz";

export const INVITE_DAYS = 7;
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const TOKEN_RE = /^[A-Za-z0-9_-]{32,64}$/;

export const newToken = () => crypto.randomBytes(32).toString("hex");
export const hashToken = (t: string) => crypto.createHash("sha256").update(t).digest("hex");
export const expiryDate = () => new Date(Date.now() + INVITE_DAYS * 86400000);

export const baseUrl = (origin: string) =>
  (process.env.NEXT_PUBLIC_APP_URL || origin).replace(/\/$/, "");
export const linkFor = (base: string, token: string) =>
  `${base}/auth/accept-invite?token=${token}`;

/* Seats = active members + invites still waiting */
export async function seatInfo(companyId: string) {
  const company = await Company.findById(companyId)
    .select("maxUsers maxManagers")
    .lean<{ maxUsers?: number; maxManagers?: number }>();
  if (!company) throw new HttpError(404, "Company not found");

  const live = { companyId, status: "PENDING", expiresAt: { $gt: new Date() } };
  const [members, managers, pending, pendingManagers] = await Promise.all([
    Membership.countDocuments({ companyId, status: "ACTIVE" }),
    Membership.countDocuments({ companyId, status: "ACTIVE", role: "MANAGER" }),
    Invite.countDocuments(live),
    Invite.countDocuments({ ...live, role: "MANAGER" }),
  ]);

  return {
    max: company.maxUsers ?? 3,
    maxManagers: company.maxManagers ?? 1,
    used: members + pending,
    managersUsed: managers + pendingManagers,
  };
}

export const expireStale = (companyId: string) =>
  Invite.updateMany(
    { companyId, status: "PENDING", expiresAt: { $lte: new Date() } },
    { $set: { status: "EXPIRED" } },
  );