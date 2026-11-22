import { NextRequest } from "next/server";
import { api, readBody } from "../../../lib/auth/auth.http";
import { AuthError, ok, tooMany } from "../../../lib/auth/auth.errors";
import { clientIp, limited } from "../../../lib/rateLimit";
import { hashToken, TOKEN_RE } from "../../../lib/invites";
import inviteModel from "../../../model/invite.model";
import User from "../../../model/user.model";
import { hashPassword, verifyPassword } from "../../../lib/auth/password.service";
import Membership from "../../../model/membership.model";
import Company from "../../../model/company.model";
import TeamMember from "../../../model/TeamMember";


const invalid = () => new AuthError(410, "INVITE_INVALID", "This invite is no longer valid.");

export const GET = api(async (req: NextRequest) => {
  if (limited(`acc-get:${clientIp(req)}`, 30, 60_000)) throw tooMany();
  const token = req.nextUrl.searchParams.get("token") ?? "";
  if (!TOKEN_RE.test(token)) throw invalid();

  const inv = await inviteModel.findOne({ tokenHash: hashToken(token) }).lean<{ email: string; role: string; jobTitle: string; companyId: unknown; invitedBy: unknown; status: string; expiresAt: Date }>();
  if (!inv || inv.status !== "PENDING" || inv.expiresAt <= new Date()) throw invalid();

  const [company, inviter, existing] = await Promise.all([
    Company.findById(inv.companyId).select("name").lean<{ name: string }>(),
    User.findById(inv.invitedBy).select("name").lean<{ name: string }>(),
    User.exists({ email: inv.email }),
  ]);
  return ok({ email: inv.email, role: inv.role, jobTitle: inv.jobTitle, companyName: company?.name ?? "a workspace", inviterName: inviter?.name ?? "A teammate", accountExists: !!existing, expiresAt: inv.expiresAt });
});

export const POST = api(async (req: NextRequest) => {
  if (limited(`acc-post:${clientIp(req)}`, 10, 60_000)) throw tooMany();
  const b = await readBody(req);
  const token = typeof b.token === "string" ? b.token : "";
  const password = typeof b.password === "string" ? b.password : "";
  const name = typeof b.name === "string" ? b.name.trim() : "";
  if (!TOKEN_RE.test(token)) throw invalid();
  if (password.length < 8 || password.length > 128) throw new AuthError(400, "VALIDATION_ERROR", "Password must be 8 to 128 characters.", { password: "Password must be 8 to 128 characters." });

  const invite = await inviteModel.findOne({ tokenHash: hashToken(token) });
  if (!invite || invite.status !== "PENDING" || invite.expiresAt <= new Date()) throw invalid();

  let user = await User.findOne({ email: invite.email }).select("+password status");
  if (user) {
    if (user.status === "DISABLED") throw new AuthError(403, "ACCOUNT_DISABLED", "This account is disabled.");
    if (!(await verifyPassword(user.password, password)).ok) throw new AuthError(401, "INVALID_CREDENTIALS", "Incorrect password for this account.", { password: "Incorrect password for this account." });
    if (await Membership.exists({ userId: user._id, companyId: invite.companyId, status: "ACTIVE" })) throw new AuthError(409, "ALREADY_MEMBER", "You are already in this workspace.");
  } else if (name.length < 2 || name.length > 60) {
    throw new AuthError(400, "VALIDATION_ERROR", "Enter your name (2 to 60 characters).", { name: "Enter your name (2 to 60 characters)." });
  }

  const company = await Company.findById(invite.companyId).select("maxUsers maxManagers").lean<{ maxUsers?: number; maxManagers?: number }>();
  if (!company) throw invalid();
  const [members, managers] = await Promise.all([
    Membership.countDocuments({ companyId: invite.companyId, status: "ACTIVE" }),
    Membership.countDocuments({ companyId: invite.companyId, status: "ACTIVE", role: "MANAGER" }),
  ]);
  if (members >= (company.maxUsers ?? 3)) throw new AuthError(409, "NO_SEATS", "This workspace has no free seats. Ask the admin.");
  if (invite.role === "MANAGER" && managers >= (company.maxManagers ?? 1)) throw new AuthError(409, "NO_MANAGER_SEATS", "This workspace has no manager seats left. Ask the admin.");

  // Only one request can win this
  const claimed = await inviteModel.findOneAndUpdate({ _id: invite._id, status: "PENDING", expiresAt: { $gt: new Date() } }, { $set: { status: "ACCEPTED", acceptedAt: new Date() } }, { new: true });
  if (!claimed) throw invalid();

  try {
    if (!user) {
      // the invite email proves they own the address, so it is verified
      user = await User.create({ name, email: invite.email, password: await hashPassword(password), status: "ACTIVE", emailVerifiedAt: new Date() });
    }
    await Membership.findOneAndUpdate(
      { userId: user._id, companyId: invite.companyId },
      { $set: { role: invite.role, jobTitle: invite.jobTitle, departmentId: invite.departmentId ?? null, status: "ACTIVE" } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    if (invite.teamId) {
      await TeamMember.findOneAndUpdate({ companyId: invite.companyId, teamId: invite.teamId, userId: user._id }, { $set: { jobTitle: invite.jobTitle } }, { upsert: true, new: true, setDefaultsOnInsert: true });
    }
  } catch (e) {
    await inviteModel.updateOne({ _id: invite._id }, { $set: { status: "PENDING" }, $unset: { acceptedAt: 1 } });
    throw e;
  }
  return ok({ accepted: true, email: invite.email });
});