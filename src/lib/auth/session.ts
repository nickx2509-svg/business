import { cookies, headers } from "next/headers";
import { COOKIE } from "./auth.constants";
import { identityFromToken } from "./session.service";
import connectDB from "../db";

/* Same shape as Auth.js, so migrating a file = changing its import */
export async function auth() {
  await connectDB();
  const h = await headers();
  let token: string | null = null;
  if (h.get("x-argus-client") === "mobile") {
    const a = h.get("authorization") ?? "";
    token = a.startsWith("Bearer ") ? a.slice(7) : null;
  } else {
    token = (await cookies()).get(COOKIE.access)?.value ?? null;
  }
  const id = await identityFromToken(token);
  if (!id) return null;
  return { user: { id: id.userId, name: id.name, email: id.email, status: id.status, companyId: id.companyId, role: id.role } };
}