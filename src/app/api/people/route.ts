import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { listPeople } from "../../../lib/people/people.service";
import { gate } from "../../../lib/auth/gate";

export const GET = api(async (req) => {
  const me = await gate(req);                 // any role
  return ok(await listPeople(me));
});