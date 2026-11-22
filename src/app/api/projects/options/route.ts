import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { projectOptions } from "../../../../lib/projects/projects.service";


export const GET = api(async (req) => ok(await projectOptions(await gate(req))));