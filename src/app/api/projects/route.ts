import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { pinnedIds } from "../../../lib/projects/pins.service";
import { createProject, listProjects } from "../../../lib/projects/projects.service";

export const GET = api(async (req) => {
  const me = await gate(req);
  const [data, pins] = await Promise.all([listProjects(me), pinnedIds(me)]);
  const set = new Set(pins);
  return ok({ ...data, projects: data.projects.map((p) => ({ ...p, pinned: set.has(p.id) })) });
});
export const POST = api(async (req) => ok(await createProject(await gate(req, ["ADMIN", "MANAGER"]), await readBody(req)), 201));