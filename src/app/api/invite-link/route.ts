import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { sendInviteEmail } from "@/lib/resend";
import Company from "@/model/company.model";
import Invite from "@/model/invite.model";
import User from "@/model/user.model";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    // 1. Connect DB
    await connectDB();

    // 2. Get session
    const session = await auth();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3. Only ADMIN can invite
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only ADMIN can invite users" },
        { status: 403 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { error: "User is not linked to any company" },
        { status: 400 },
      );
    }

    // 4. Read body correctly
    const body = await req.json();
    const { email, role } = body;

    if (!email || !role) {
      return NextResponse.json(
        { error: "Email and role are required" },
        { status: 400 },
      );
    }

    if (!["MANAGER", "EMPLOYEE"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase().trim();

    // 5. Fetch company FIRST (important)
    const company = await Company.findById(companyId);

    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 });
    }

    const companyName = company.name;

    // 6. Check existing user
    const existedUser = await User.findOne({ email: normalizedEmail });

    if (existedUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 },
      );
    }

    // 7. Check existing active invite
    const existedInvite = await Invite.findOne({
      email: normalizedEmail,
      companyId,
      status: "PENDING",
      expiresAt: { $gt: new Date() },
    });

    if (existedInvite) {
      return NextResponse.json(
        { error: "Invite already sent to this email" },
        { status: 400 },
      );
    }

    // 8. Generate secure token
    const token = crypto.randomBytes(32).toString("hex");

    // 9. Set expiry correctly (48 hours)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    // 10. Create invite document
    const invite = await Invite.create({
      email: normalizedEmail,
      token,
      companyId,
      invitedBy: session.user.id,
      role, // MANAGER or EMPLOYEE
      expiresAt,
    });

    // 11. Build invite link
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/accept-invite?token=${token}`;

    // 12. Prepare email data
    const adminName = session.user.name || "Admin";
    const DEV_EMAIL = "thenamanhub@gmail.com";

    // 13. Send email
    await sendInviteEmail({
      to: DEV_EMAIL,
      inviteLink,
      companyName,
      adminName,
    });
    console.log("INVITE LINK:", inviteLink);

    // 14. Return success
    return NextResponse.json({
      message: "Invite sent successfully",
      inviteId: invite._id,
    });
  } catch (error) {
    console.error("Invite API Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
