import { ok } from "../../../lib/auth/auth.errors";
import { api, readBody } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { createTeam, listTeams } from "../../../lib/teams/teams.service";


export const GET = api(async (req) => ok(await listTeams(await gate(req))));
export const POST = api(async (req) => {
  const me = await gate(req, ["ADMIN", "MANAGER"]);
  return ok(await createTeam(me, await readBody(req)), 201);
});