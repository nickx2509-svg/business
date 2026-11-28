import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import User from "../../../../model/user.model";


export const runtime = "nodejs";
const same = (a: string, b: string) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));

export async function POST(req: NextRequest) {
  const secret = process.env.REALTIME_INTERNAL_SECRET || "";
  if (secret.length < 16 || !same(req.headers.get("x-internal-secret") ?? "", secret)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { userId?: string; at?: number };
  if (!b.userId || !/^[a-f0-9]{24}$/.test(b.userId)) return NextResponse.json({ error: "bad" }, { status: 400 });
  await connectDB();
  await User.updateOne({ _id: b.userId }, { $set: { lastSeenAt: new Date(b.at && b.at > 0 ? b.at : Date.now()) } });
  return NextResponse.json({ ok: true });
}