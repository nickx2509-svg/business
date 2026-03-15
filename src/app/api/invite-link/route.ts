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
    // ===============================
    // 1️⃣ CONNECT DATABASE
    // ===============================
    await connectDB();

    // ===============================
    // 2️⃣ READ SESSION (ACTIVE CONTEXT)
    // ===============================
    // 2️⃣ Get current session
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // 🔥 FIX: safely extract userId
    const inviterId = session.user.id;

    if (!inviterId) {
      return NextResponse.json(
        { error: "Invalid session: inviter not found" },
        { status: 400 },
      );
    }

    // ===============================
    // 3️⃣ ROLE GUARD (ADMIN ONLY)
    // ===============================
    if (session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only ADMIN can invite users" },
        { status: 403 },
      );
    }

    // ===============================
    // 4️⃣ ACTIVE COMPANY CHECK
    // ===============================
    const companyId = session.user.companyId;
    if (!companyId) {
      return NextResponse.json(
        { error: "No active company found" },
        { status: 400 },
      );
    }

    // ===============================
    // 5️⃣ REQUEST BODY
    // ===============================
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

    // ===============================
    // 6️⃣ VERIFY COMPANY EXISTS
    // ===============================
    const company = await Company.findById(companyId);
    if (!company) {
      return NextResponse.json({ error: "Company not found" }, { status: 400 });
    }

    // ===============================
    // 7️⃣ CHECK EXISTING USER (NO CREATE)
    // ===============================
    const user = await User.findOne({ email: normalizedEmail });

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

    // ===============================
    // 8️⃣ PREVENT DUPLICATE INVITES
    // ===============================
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

    // ===============================
    // 9️⃣ CREATE INVITE
    // ===============================
    const token = crypto.randomBytes(32).toString("hex");

    const expiresAt = new Date();
    expiresAt.setHours(expiresAt.getHours() + 48);

    const invite = await Invite.create({
      email: normalizedEmail,
      token,
      companyId,
      role,
      status: "PENDING",
      invitedBy: inviterId,
      expiresAt,
    });

    // ===============================
    // 🔟 SEND INVITE EMAIL
    // ===============================
    const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL}/accept-invite?token=${token}`;

    await sendInviteEmail({
      to: "thenamanhub@gmail.com", // dev-only
      inviteLink,
      companyName: company.name,
      adminName: session.user.name || "Admin",
    });

    console.log("INVITE LINK:", inviteLink);

    // ===============================
    // 1️⃣1️⃣ SUCCESS
    // ===============================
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
export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const invites = await Invite.find({
      companyId: session.user.companyId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({ invites });
  } catch (error) {
    console.error("GET /api/invites ERROR:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
