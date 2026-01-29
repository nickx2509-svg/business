import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { sendInviteEmail } from "@/lib/resend";
import Company from "@/model/company.model";
import Invite from "@/model/invite.model";
import User from "@/model/user.model";
import Membership from "@/model/membership.model";
import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    // 1️⃣ Connect database
    await connectDB();

    // 2️⃣ Get current session
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 3️⃣ Only ADMIN can invite users
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only ADMIN can invite users" },
        { status: 403 },
      );
    }

    // 4️⃣ Get active company from session
    const companyId = session.user.companyId;
    if (!companyId) {
      return NextResponse.json(
        { error: "No active company found" },
        { status: 400 },
      );
    }

    // 5️⃣ Read request body
    const { email, role } = await req.json();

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

    // 6️⃣ Ensure company exists
    const company = await Company.findById(companyId);
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 });
    }

    // 7️⃣ Find user IF EXISTS (❗ DO NOT CREATE USER HERE)
    const user = await User.findOne({ email: normalizedEmail });

    // 8️⃣ If user exists, ensure they are not already in this company
    if (user) {
      const existingMembership = await Membership.findOne({
        userId: user._id,
        companyId,
      });

      if (existingMembership) {
        return NextResponse.json(
          { error: "User already belongs to this company" },
          { status: 400 },
        );
      }
    }

    // 9️⃣ Prevent duplicate pending invite for same company
    const existingInvite = await Invite.findOne({
      email: normalizedEmail,
      companyId,
      status: "PENDING",
      expiresAt: { $gt: new Date() },
    });

    if (existingInvite) {
      return NextResponse.json(
        { error: "Invite already sent to this email" },
        { status: 400 },
      );
    }

    // 🔟 Generate secure invite token
    const token = crypto.randomBytes(32).toString("hex");

    // 1️⃣1️⃣ Set invite expiry (48 hours)
    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    // 1️⃣2️⃣ Create Invite document
    const invite = await Invite.create({
      email: normalizedEmail,
      token,
      companyId,
      invitedBy: session.user.id,
      role,
      status: "PENDING",
      expiresAt,
    });

    // 1️⃣3️⃣ Build invite link
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/accept-invite?token=${token}`;

    // 1️⃣4️⃣ Send email (DEV mode)
    await sendInviteEmail({
      to: "thenamanhub@gmail.com",
      inviteLink,
      companyName: company.name,
      adminName: session.user.name || "Admin",
    });

    console.log("INVITE LINK:", inviteLink);

    // 1️⃣5️⃣ Success response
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
