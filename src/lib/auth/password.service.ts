import { hash, verify } from "@node-rs/argon2";
import bcrypt from "bcryptjs";

/* OWASP-recommended Argon2id settings. The algorithm defaults to Argon2id. */
const OPTS = { memoryCost: 19456, timeCost: 2, parallelism: 1 };

export const hashPassword = (plain: string) => hash(plain, OPTS);

/* A real hash to compare against when the user does not exist, so timing does not reveal accounts */
let dummy: Promise<string> | null = null;
const dummyHash = () => (dummy ??= hash("argus-timing-padding", OPTS));

export async function verifyPassword(stored: string | undefined | null, plain: string) {
  if (!stored) {
    await verify(await dummyHash(), plain).catch(() => false);
    return { ok: false, needsRehash: false };
  }
  if (stored.startsWith("$argon2")) {
    const ok = await verify(stored, plain).catch(() => false);
    return { ok, needsRehash: false };
  }
  // legacy bcrypt hash from the old system
  const ok = await bcrypt.compare(plain, stored).catch(() => false);
  return { ok, needsRehash: ok };
}