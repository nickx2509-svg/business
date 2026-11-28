import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { pinnedProjects } from "../../../../lib/projects/pins.service";


export const GET = api(async (req) => ok(await pinnedProjects(await gate(req))));