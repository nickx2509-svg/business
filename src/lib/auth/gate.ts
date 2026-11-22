import { NextRequest } from "next/server";
import { AuthError } from "./auth.errors";
import { requireCsrf } from "./auth.http";
import { authenticate } from "./session.service";
import type { Role } from "./auth.types";

/* First line of every protected route:
   blocks cross-site requests, checks CSRF on changes, proves who is calling,
   requires a workspace, and checks the role (read from the database). */
export async function gate(req: NextRequest, allowed?: Role[]) {
  (req);
  if (!["GET", "HEAD", "OPTIONS"].includes(req.method)) requireCsrf(req);

  const me = await authenticate(req);
  if (!me.companyId || !me.role) throw new AuthError(403, "NO_WORKSPACE", "Choose a workspace first.");
  if (allowed && !allowed.includes(me.role)) throw new AuthError(403, "FORBIDDEN", "You do not have permission to do this.");

  return { userId: me.userId, sid: me.sid, name: me.name, companyId: me.companyId, role: me.role };
}