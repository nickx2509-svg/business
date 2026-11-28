import { AuthError, ok } from "../../../../lib/auth/auth.errors";
import { api, readBody } from "../../../../lib/auth/auth.http";
import { gate } from "../../../../lib/auth/gate";
import connectDB from "../../../../lib/db";
import pushDeviceModel from "../../../../model/pushDevice.model";


export const POST = api(async (req) => {
  const me = await gate(req);
  const b = await readBody(req);
  const token = typeof b.token === "string" ? b.token : "";
  if (!/^(Expo|Exponent)PushToken\[[\w-]+\]$/.test(token)) throw new AuthError(400, "VALIDATION_ERROR", "Invalid device token.");
  await connectDB();
  // a token belongs to whoever signed in last on this phone
  await pushDeviceModel.updateOne({ token }, { $set: { userId: me.userId, companyId: me.companyId, platform: String(b.platform ?? "").slice(0, 20), lastSeenAt: new Date() } }, { upsert: true });
  return ok({ registered: true });
});

export const DELETE = api(async (req) => {
  const me = await gate(req);
  const token = (await readBody(req)).token;
  await connectDB();
  if (typeof token === "string") await pushDeviceModel.deleteOne({ token, userId: me.userId });
  return ok({ removed: true });
});