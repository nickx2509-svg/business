import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { createData } from "../../../../lib/invites/invites.service";



export const GET = api(async (req) => ok(await createData(await gate(req, ["ADMIN", "MANAGER"]))));