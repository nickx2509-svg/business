import { ok } from "../../../lib/auth/auth.errors";
import { api } from "../../../lib/auth/auth.http";
import { gate } from "../../../lib/auth/gate";
import connectDB from "../../../lib/db";
import { onlineFromSocket } from "../../../lib/realtime/presence";
import authSessionModel from "../../../model/authSession.model";
import Membership from "../../../model/membership.model";
import User from "../../../model/user.model";

export const GET = api(async (req) => {
  const me = await gate(req);
  await connectDB();
  const want = (req.nextUrl.searchParams.get("ids") ?? "").split(",").filter((x) => /^[a-f0-9]{24}$/.test(x)).slice(0, 50);

  let online = await onlineFromSocket({ cid: me.companyId });
  if (!online) { // realtime server unreachable: fall back to recent sessions
    const staff = (await Membership.find({ companyId: me.companyId, status: "ACTIVE" }).distinct("userId")).map(String);
    online = (await authSessionModel.distinct("userId", { userId: { $in: staff }, lastUsedAt: { $gte: new Date(Date.now() - 5 * 60_000) } })).map(String);
  }
  const seen: Record<string, string> = {};
  if (want.length) {
    const ok2 = new Set((await Membership.find({ companyId: me.companyId, userId: { $in: want } }).distinct("userId")).map(String)); // only people in your company
    (await User.find({ _id: { $in: want.filter((x) => ok2.has(x)) } }).select("lastSeenAt").lean<{ _id: unknown; lastSeenAt?: Date }[]>()).forEach((u) => { if (u.lastSeenAt) seen[String(u._id)] = u.lastSeenAt.toISOString(); });
  }
  return ok({ online, seen });
});