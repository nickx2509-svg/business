import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createProject, listProjects } from "../../../lib/projects/projects.service";


export const GET = api(async (req) => ok(await listProjects(await gate(req))));
export const POST = api(async (req) => ok(await createProject(await gate(req, ["ADMIN", "MANAGER"]), await readBody(req)), 201));