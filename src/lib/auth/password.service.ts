
import { hash, verify } from "@node-rs/argon2";
import bcrypt from "bcryptjs";

// Argon2id configuration

const OPTS = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};

// ============================================================
// HASH NEW PASSWORD
// ============================================================

export const hashPassword = (plain: string) =>
  hash(plain, OPTS);

// ============================================================
// TIMING PROTECTION
// ============================================================

let dummy: Promise<string> | null = null;

const dummyHash = () =>
  (dummy ??= hash("argus-timing-padding", OPTS));

// ============================================================
// VERIFY PASSWORD
// ============================================================

export async function verifyPassword(
  stored: string | undefined | null,
  plain: string
): Promise<{
  ok: boolean;
  needsRehash: boolean;
}> {
  // Missing password or user.

  if (!stored) {
    await verify(
      await dummyHash(),
      plain
    ).catch(() => false);

    return {
      ok: false,
      needsRehash: false,
    };
  }

  // Current Argon2 password format.

  if (stored.startsWith("$argon2")) {
    const ok = await verify(
      stored,
      plain
    ).catch(() => false);

    return {
      ok,
      needsRehash: false,
    };
  }

  // Legacy bcrypt password format.

  if (/^\$2[aby]\$/.test(stored)) {
    const ok = await bcrypt
      .compare(plain, stored)
      .catch(() => false);

    return {
      ok,
      needsRehash: ok,
    };
  }

  // Unsupported password format.

  await verify(
    await dummyHash(),
    plain
  ).catch(() => false);

  return {
    ok: false,
    needsRehash: false,
  };
}
