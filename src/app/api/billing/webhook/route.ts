import { NextRequest, NextResponse } from "next/server";
import { handleWebhook } from "../../../../lib/billing/billing.service";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const raw = await req.text(); // the signature needs the exact raw body
  try {
    await handleWebhook(raw, req.headers.get("stripe-signature"));
    return NextResponse.json({ received: true });
  } catch (e) {
    const forged = e instanceof Error && /signature|bad-signature/i.test(e.message);
    console.error("[billing] webhook error:", e instanceof Error ? e.message : "unknown");
    return NextResponse.json({ error: forged ? "invalid" : "failed" }, { status: forged ? 400 : 500 }); // 500 makes Stripe retry
  }
}