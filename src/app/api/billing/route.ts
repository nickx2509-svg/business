import { NextRequest } from "next/server";
import { ok } from "../../../lib/auth/auth.errors";
import { gate } from "../../../lib/auth/gate";
import { summary } from "../../../lib/billing/billing.service";

export async function GET(req: NextRequest) {
  const me = await gate(req);
  const data = await summary(me);
  return ok(data);
}