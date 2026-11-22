import { ok } from "../../../../lib/auth/auth.errors";
import { api } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import { searchAssignees } from "../../../../lib/tasks/tasks.service";


export const GET = api(async (req) => ok(await searchAssignees(await gate(req), req.nextUrl.searchParams.get("q") ?? "")));