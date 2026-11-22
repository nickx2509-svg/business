import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createDepartment, listDepartments } from "../../../lib/departments/departments.services";

export const GET = api(async (req) => ok(await listDepartments(await gate(req))));

export const POST = api(async (req) => {
  const me = await gate(req, ["ADMIN"]);
  return ok(await createDepartment(me, await readBody(req)), 201);
});