import { SignJWT, jwtVerify } from "jose";

const secret = process.env.AUTH_SECRET;

if (!secret) {
  throw new Error("AUTH_SECRET is not configured");
}

const secretKey = new TextEncoder().encode(secret);

export async function createMobileAccessToken(payload: {
  userId: string;
}) {
  return await new SignJWT({
    userId: payload.userId,
    type: "mobile-access",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(secretKey);
}

export async function verifyMobileAccessToken(token: string) {
  const { payload } = await jwtVerify(token, secretKey);

  if (payload.type !== "mobile-access") {
    throw new Error("Invalid token type");
  }

  return payload;
}