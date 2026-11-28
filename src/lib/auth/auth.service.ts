import User from "../../model/user.model";
import Company from "../../model/company.model";
import Membership from "../../model/membership.model";
import { limited } from "../rateLimit";
import { AuthError, tooMany } from "./auth.errors";
import { parseCode, parseEmail, parseName, parsePassword, type Purpose } from "./auth.validation";
import { hashPassword, verifyPassword } from "./password.service";
import { consumeCode, issueCode } from "./otp.service";
import { sendCodeEmail, sendSecurityNotice } from "./email.service";
import { revokeAll } from "./session.service";
import type { ClientInfo } from "./auth.types";
import type { Types } from "mongoose";

const MIN = 60_000;
const HOUR = 60 * MIN;

type Lite = { _id: Types.ObjectId; emailVerifiedAt?: Date | null; status?: string };

/* An account from the old system has no verification date but does belong to a company.
   Treat it as verified and record that. A squatter's sign-up never has a membership. */
async function isVerified(u: Lite | null | undefined): Promise<boolean> {
  if (!u) return false;
  if (u.emailVerifiedAt) return true;
  const member = await Membership.exists({ userId: u._id, status: "ACTIVE" });
  if (!member) return false;
  await User.updateOne({ _id: u._id }, { $set: { emailVerifiedAt: new Date() } }, { strict: false });
  return true;
}

async function sendCode(email: string, purpose: Purpose) {
  const code = await issueCode(email, purpose);
  await sendCodeEmail(email, purpose, code);
}

/* Same answer whether or not the account exists. A cooldown never reveals anything. */
const quiet = (p: Promise<unknown>) =>
  p.catch((e) => {
    if (e instanceof AuthError && (e.code === "RESEND_COOLDOWN" || e.code === "EMAIL_FAILED")) return;
    throw e;
  });

/* ---------- Step 1: which path does this email take? ---------- */
export async function checkEmail(raw: unknown, c: ClientInfo) {
  const email = parseEmail(raw);
  if (limited(`chk:ip:${c.ip}`, 30, MIN) || limited(`chk:em:${email}`, 10, 10 * MIN)) throw tooMany();

  const u = await User.findOne({ email })
    .select("+password emailVerifiedAt googleId status")
    .lean<{ _id: Types.ObjectId; password?: string; emailVerifiedAt?: Date | null; googleId?: string; status?: string }>();

  if (!u || !(await isVerified(u))) return { next: "register" as const, email };
  return { next: "login" as const, email, methods: { password: !!u.password, otp: true, google: !!u.googleId } };
}

/* ---------- Registration ---------- */
export async function register(input: { name?: unknown; email?: unknown; password?: unknown }, c: ClientInfo) {
  const name = parseName(input.name);
  const email = parseEmail(input.email);
  const password = parsePassword(input.password);
  if (limited(`reg:ip:${c.ip}`, 10, HOUR) || limited(`reg:em:${email}`, 5, HOUR)) throw tooMany();

  const existing = await User.findOne({ email }).select("emailVerifiedAt status").lean<Lite>();
  if (await isVerified(existing)) {
    throw new AuthError(409, "ACCOUNT_EXISTS", "An account with this email already exists. Sign in instead.");
  }

  const passwordHash = await hashPassword(password);
  if (existing) {
    // An abandoned, unverified sign-up. Only the inbox owner can finish it, so the newest attempt replaces it.
    await User.updateOne({ _id: existing._id }, { $set: { name, password: passwordHash, emailVerifiedAt: null } }, { strict: false });
  } else {
    try {
      await User.create({ name, email, password: passwordHash, status: "ACTIVE" });
    } catch (e) {
      if ((e as { code?: number }).code === 11000) {
        throw new AuthError(409, "ACCOUNT_EXISTS", "An account with this email already exists. Sign in instead.");
      }
      if ((e as { name?: string }).name === "ValidationError") {
        // Your User schema requires a field this flow does not set. The terminal shows which one.
        console.error("[auth] User.create validation failed:", (e as Error).message);
        throw new AuthError(500, "USER_SCHEMA", "Account could not be created. Check the server log.");
      }
      throw e;
    }
  }
  const skipVerification =
  process.env.NODE_ENV === "development" &&
  process.env.AUTH_SKIP_EMAIL_VERIFICATION === "true";

if (skipVerification) {
  const user = await User.findOneAndUpdate(
    { email, status: "ACTIVE" },
    {
      $set: {
        emailVerifiedAt: new Date(),
      },
    },
    { new: true }
  ).select("_id");

  if (!user) {
    throw new AuthError(
      500,
      "USER_SCHEMA",
      "Account could not be created."
    );
  }

  return {
    email,
    userId: String(user._id),
  };
}

await sendCode(email, "VERIFY_EMAIL");

return { email };
}

/* ---------- Password sign-in ---------- */
export async function loginPassword(
  input: {
    email?: unknown;
    password?: unknown;
  },
  c: ClientInfo
) {
  const email = parseEmail(input.email);

  const password =
    typeof input.password === "string"
      ? input.password
      : "";

  // 1. Validate credentials

  if (!password || password.length > 128) {
    throw new AuthError(
      400,
      "VALIDATION_ERROR",
      "Enter your password.",
      {
        password: "Enter your password.",
      }
    );
  }

  // 2. Rate limiting

  if (
    limited(`login:${c.ip}:${email}`, 8, 15 * MIN) ||
    limited(`login:em:${email}`, 20, HOUR) ||
    limited(`login:ip:${c.ip}`, 60, 15 * MIN)
  ) {
    throw tooMany();
  }

  // 3. Find user and explicitly select password

  const user = await User.findOne({ email })
    .select("+password status emailVerifiedAt");

  const storedPassword = user?.password;

  // 4. Development diagnostics
  // Never log passwords or password hashes.

  if (process.env.NODE_ENV === "development") {
    console.log("[ARGUS Auth] Password login:", {
      userFound: !!user,
      hasPassword: !!storedPassword,

      passwordFormat:
        typeof storedPassword !== "string" ||
        !storedPassword
          ? "MISSING"
          : storedPassword.startsWith("$argon2")
            ? "ARGON2"
            : /^\$2[aby]\$/.test(storedPassword)
              ? "BCRYPT"
              : "UNKNOWN",

      status: user?.status,
      emailVerified: !!user?.emailVerifiedAt,
    });
  }

  // 5. Verify password
  // Verification runs even if the user does not exist.

  const result = await verifyPassword(
    storedPassword,
    password
  );

  if (process.env.NODE_ENV === "development") {
    console.log("[ARGUS Auth] Verification:", {
      valid: result.ok,
      needsRehash: result.needsRehash,
    });
  }

  if (!user || !result.ok) {
    throw new AuthError(
      401,
      "INVALID_CREDENTIALS",
      "Unable to sign in with these credentials."
    );
  }

  // 6. Check account status

  if (user.status === "DISABLED") {
    throw new AuthError(
      403,
      "ACCOUNT_DISABLED",
      "This account has been disabled. Contact your admin."
    );
  }

  // 7. Upgrade legacy password hash when required

  if (result.needsRehash) {
    const upgradedHash = await hashPassword(password);

    await User.updateOne(
      {
        _id: user._id,
        password: storedPassword,
      },
      {
        $set: {
          password: upgradedHash,
        },
      }
    );
  }

  // 8. Check email verification

  const verified = await isVerified(user);

  if (!verified) {
    await quiet(
      sendCode(email, "VERIFY_EMAIL")
    );

    return {
      needsVerification: true as const,
      email,
    };
  }

  // 9. Return authenticated user

  return {
    userId: String(user._id),
  };
}

/* ---------- Email codes ---------- */
export async function sendOtp(rawEmail: unknown, purpose: Purpose, c: ClientInfo) {
  const email = parseEmail(rawEmail);
  if (limited(`otp:ip:${c.ip}`, 20, 10 * MIN) || limited(`otp:em:${email}`, 8, HOUR)) throw tooMany();
  const u = await User.findOne({ email }).select("status emailVerifiedAt").lean<Lite>();
  const verified = await isVerified(u);

  // Always the same reply. A code is only sent when it makes sense.
  if (purpose === "LOGIN" && u && u.status !== "DISABLED" && verified) await quiet(sendCode(email, "LOGIN"));
  if (purpose === "VERIFY_EMAIL" && u && !verified) await quiet(sendCode(email, "VERIFY_EMAIL"));
  return { sent: true };
}

export async function verifyOtp(input: { email?: unknown; code?: unknown }, purpose: "LOGIN" | "VERIFY_EMAIL", c: ClientInfo) {
  const email = parseEmail(input.email);
  const code = parseCode(input.code);
  if (limited(`otpv:ip:${c.ip}`, 30, 10 * MIN) || limited(`otpv:em:${email}`, 15, 10 * MIN)) throw tooMany();

  await consumeCode(email, purpose, code);
  const user = await User.findOne({ email }).select("status emailVerifiedAt");
  const gone = new AuthError(400, "INVALID_CODE", "That code is not valid or has expired.", { code: "That code is not valid or has expired." });
  if (!user) throw gone;
  if (user.status === "DISABLED") throw new AuthError(403, "ACCOUNT_DISABLED", "This account has been disabled. Contact your admin.");
  if (!user.emailVerifiedAt) await User.updateOne({ _id: user._id }, { $set: { emailVerifiedAt: new Date() } }, { strict: false });
  return String(user._id);
}

/* ---------- Forgot and reset password ---------- */
export async function forgotPassword(rawEmail: unknown, c: ClientInfo) {
  const email = parseEmail(rawEmail);
  if (limited(`fp:ip:${c.ip}`, 10, HOUR) || limited(`fp:em:${email}`, 5, HOUR)) throw tooMany();
  const u = await User.findOne({ email }).select("status").lean<{ status?: string }>();
  if (u && u.status !== "DISABLED") await quiet(sendCode(email, "RESET_PASSWORD"));
  return { sent: true };
}

export async function resetPassword(input: { email?: unknown; code?: unknown; password?: unknown }, c: ClientInfo) {
  const email = parseEmail(input.email);
  const code = parseCode(input.code);
  const password = parsePassword(input.password);
  if (limited(`rp:ip:${c.ip}`, 20, HOUR) || limited(`rp:em:${email}`, 10, HOUR)) throw tooMany();

  await consumeCode(email, "RESET_PASSWORD", code);
  const user = await User.findOne({ email }).select("status");
  if (!user || user.status === "DISABLED") {
    throw new AuthError(400, "INVALID_CODE", "That code is not valid or has expired.", { code: "That code is not valid or has expired." });
  }

  await User.updateOne({ _id: user._id }, { $set: { password: await hashPassword(password), emailVerifiedAt: new Date() } }, { strict: false });
  await revokeAll(String(user._id));
  await sendSecurityNotice(email, "Your ARGUS password was reset.");
  return { reset: true };
}

export async function changePassword(userId: string, sid: string, input: { currentPassword?: unknown; newPassword?: unknown }, c: ClientInfo) {
  if (limited(`cp:${userId}`, 10, HOUR)) throw tooMany();
  const current = typeof input.currentPassword === "string" ? input.currentPassword : "";
  const next = parsePassword(input.newPassword, "newPassword");

  const user = await User.findById(userId).select("+password email");
  const res = await verifyPassword(user?.password, current);
  if (!user || !res.ok) throw new AuthError(400, "INVALID_CREDENTIALS", "Your current password is not correct.", { currentPassword: "Your current password is not correct." });
  if (next === current) throw new AuthError(400, "VALIDATION_ERROR", "Choose a different password.", { newPassword: "Choose a different password." });

  await User.updateOne({ _id: userId }, { $set: { password: await hashPassword(next) } });
  await revokeAll(userId, sid);
  await sendSecurityNotice(user.email, "Your ARGUS password was changed.");
  void c;
  return { changed: true };
}

export async function canUseCompany(userId: string, companyId: unknown) {
  if (typeof companyId !== "string") return null;
  const m = await Membership.findOne({ userId, companyId, status: "ACTIVE" }).select("_id").lean();
  if (!m) return null;
  return Company.findById(companyId).select("slug name").lean<{ slug: string; name: string }>();
}