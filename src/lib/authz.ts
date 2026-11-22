import { NextResponse } from "next/server";
import { auth } from "./auth/session"; // the NEW auth
import { AuthError } from "./auth/auth.errors";
import connectDB from "./db";
import Membership from "../model/membership.model";

export type Role = "ADMIN" | "MANAGER" | "EMPLOYEE";

/* An HttpError is an AuthError, so the new api() wrapper understands it too */
export class HttpError extends AuthError {
  constructor(status: number, message: string) {
    super(status, "HTTP_ERROR", message);
  }
}

/* Old-style guard, kept for routes you have not migrated yet */
export async function requireMember(allowed?: Role[]) {
  const session = await auth();
  if (!session?.user?.id || !session.user.companyId) throw new HttpError(401, "Unauthorized");

  await connectDB();
  const m = await Membership.findOne({
    userId: session.user.id,
    companyId: session.user.companyId,
    status: "ACTIVE",
  })
    .select("role")
    .lean<{ role: Role }>();

  if (!m) throw new HttpError(403, "You are not an active member of this company");
  if (allowed && !allowed.includes(m.role)) throw new HttpError(403, "You do not have permission to do this");

  return {
    userId: session.user.id as string,
    companyId: session.user.companyId as string,
    role: m.role,
    name: (session.user.name as string) ?? "",
  };
}

/* Old-style error response: { error: "text" } */
export function fail(err: unknown) {
  if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
  console.error(err);
  return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
}