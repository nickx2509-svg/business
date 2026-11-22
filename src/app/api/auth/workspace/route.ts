import { AuthError, ok } from "../../../../lib/auth/auth.errors";
import { api, readBody, requireCsrf } from "../../../../lib/auth/auth.http";
import { canUseCompany } from "../../../../lib/auth/auth.service";
import { authenticate, setActiveCompany } from "../../../../lib/auth/session.service";

export const POST = api(async (req) => {
  requireCsrf(req);
  const me = await authenticate(req);
  const body = await readBody(req);           // read once
  const company = await canUseCompany(me.userId, body.companyId);
  if (!company) throw new AuthError(403, "FORBIDDEN", "You are not a member of that workspace.");
  await setActiveCompany(me.sid, body.companyId as string);
  return ok({ next: `/${company.slug}` });
});