import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { portal } from "../../../../lib/billing/billing.service";

export const POST = api(async (req) => {
  const me = await gate(req, ["ADMIN"]);
  const slug = req.nextUrl.searchParams.get("slug") ?? "";
  return ok(await portal(me, `${req.nextUrl.origin}/${slug.replace(/[^a-z0-9-]/gi, "")}/billing`));
});