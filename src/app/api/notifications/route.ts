import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import { listNotifications } from "../../../lib/notifications/notifications.service";

export const GET = api(async (req) => ok(await listNotifications(await gate(req), req.nextUrl.searchParams)));