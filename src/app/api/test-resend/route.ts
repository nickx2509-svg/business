import { NextResponse } from "next/server";
import { sendInviteEmail } from "@/lib/mailer";

export async function GET() {
  await sendInviteEmail({
    to: "anyrandom@gmail.com", // this will be ignored
    inviteLink: "https://example.com/invite",
    companyName: "AI Business Cloud",
    adminName: "Naman",
  });

  return NextResponse.json({ success: true });
}
