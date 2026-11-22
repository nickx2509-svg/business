import crypto from "crypto";
import AuthCode from "../../model/authCode.model";
import { OTP_MAX_ATTEMPTS, OTP_RESEND_S, OTP_TTL_MS } from "./auth.constants";
import { AuthError } from "./auth.errors";
import type { Purpose } from "./auth.validation";
import { jwtKey } from "./token.service";

/* HMAC with a server secret: a leaked database cannot be brute-forced offline */
const digest = (email: string, purpose: string, code: string) =>
  crypto.createHmac("sha256", jwtKey()).update(`otp:${purpose}:${email}:${code}`).digest("hex");

const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function issueCode(email: string, purpose: Purpose): Promise<string> {
  const last = await AuthCode.findOne({ email, purpose, consumedAt: null }).sort({ createdAt: -1 }).select("createdAt").lean<{ createdAt: Date }>();
  if (last) {
    const wait = OTP_RESEND_S - Math.floor((Date.now() - last.createdAt.getTime()) / 1000);
    if (wait > 0) throw new AuthError(429, "RESEND_COOLDOWN", `Wait ${wait} seconds before asking for another code.`, undefined, wait);
  }
  await AuthCode.updateMany({ email, purpose, consumedAt: null }, { $set: { consumedAt: new Date() } }); // old codes die
  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
  await AuthCode.create({ email, purpose, codeHash: digest(email, purpose, code), expiresAt: new Date(Date.now() + OTP_TTL_MS) });
  return code;
}

const invalid = () => new AuthError(400, "INVALID_CODE", "That code is not valid or has expired.", { code: "That code is not valid or has expired." });

/* Single use, attempt-limited, constant-time compare */
export async function consumeCode(email: string, purpose: Purpose, code: string) {
  const doc = await AuthCode.findOne({ email, purpose, consumedAt: null, expiresAt: { $gt: new Date() } }).sort({ createdAt: -1 }).select("_id");
  if (!doc) throw invalid();

  const tried = await AuthCode.findOneAndUpdate(
    { _id: doc._id, consumedAt: null, attempts: { $lt: OTP_MAX_ATTEMPTS } },
    { $inc: { attempts: 1 } },
    { new: true },
  );
  if (!tried) throw new AuthError(429, "TOO_MANY_ATTEMPTS", "Too many wrong codes. Request a new code.");

  if (!same(tried.codeHash, digest(email, purpose, code))) throw invalid();

  const used = await AuthCode.findOneAndUpdate({ _id: doc._id, consumedAt: null }, { $set: { consumedAt: new Date() } });
  if (!used) throw invalid(); // someone else used it in the same instant (replay)
}