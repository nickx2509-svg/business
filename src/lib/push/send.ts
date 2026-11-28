import pushDeviceModel from "../../model/pushDevice.model";
import connectDB from "../db";

export async function sendPush(userIds: string[], m: { title: string; body?: string; data?: Record<string, string> }) {
  try {
    await connectDB();
    const devices = await pushDeviceModel.find({ userId: { $in: userIds } }).select("token").lean<{ token: string }[]>();
    if (!devices.length) return;
    const msgs = devices.map((d) => ({ to: d.token, sound: "default", title: m.title.slice(0, 100), body: (m.body ?? "").slice(0, 160), data: m.data ?? {}, channelId: "default" }));
    for (let i = 0; i < msgs.length; i += 100) {
      const r = await fetch("https://exp.host/--/api/v2/push/send", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(msgs.slice(i, i + 100)) });
      const j = (await r.json().catch(() => ({}))) as { data?: { status: string; details?: { error?: string } }[] };
      // a phone that uninstalled the app is cleaned up
      const dead = (j.data ?? []).map((t, k) => (t.details?.error === "DeviceNotRegistered" ? msgs[i + k].to : null)).filter(Boolean);
      if (dead.length) await pushDeviceModel.deleteMany({ token: { $in: dead } });
    }
  } catch (e) { console.warn("[push] failed", e instanceof Error ? e.message : ""); }
}