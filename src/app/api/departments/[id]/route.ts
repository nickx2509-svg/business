import { ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { deleteDepartment, departmentDetail, updateDepartment } from "../../../../lib/departments/departments.services";

type Ctx = { params: Promise<{ id: string }> };

export const GET = api<Ctx>(async (req, ctx) => ok(await departmentDetail(await gate(req), (await ctx.params).id)));

export const PATCH = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await updateDepartment(me, (await ctx.params).id, await readBody(req)));
});

export const DELETE = api<Ctx>(async (req, ctx) => {
  const me = await gate(req, ["ADMIN"]);
  return ok(await deleteDepartment(me, (await ctx.params).id));
});