import connectDB from "@/lib/db";
import Invite from "@/model/invite.model";
import User from "@/model/user.model";
import Membership from "@/model/membership.model";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    // 1️⃣ Connect DB
    await connectDB();

    // 2️⃣ Read request body
    const { token, name, password } = await req.json();

    if (!token || !name || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    // 3️⃣ Find invite
    const invite = await Invite.findOne({ token });

    if (!invite) {
      return NextResponse.json(
        { error: "Invalid invite token" },
        { status: 400 },
      );
    }

    if (invite.status !== "PENDING") {
      return NextResponse.json(
        { error: "Invite already used or expired" },
        { status: 400 },
      );
    }

    if (invite.expiresAt < new Date()) {
      invite.status = "EXPIRED";
      await invite.save();

      return NextResponse.json(
        { error: "Invite has expired" },
        { status: 400 },
      );
    }

    // 4️⃣ FIND OR CREATE USER (MUST SUCCEED)
    let user = await User.findOne({ email: invite.email });

    if (!user) {
      user = await User.create({
        name,
        email: invite.email,
        password,
        role: invite.role, // REQUIRED by schema
        status: "ACTIVE",
      });
    }

    // 🛑 HARD SAFETY CHECK
    if (!user || !user._id) {
      throw new Error("User creation failed");
    }

    // 5️⃣ CREATE / UPDATE MEMBERSHIP (SAFE & IDEMPOTENT)
    await Membership.findOneAndUpdate(
      {
        userId: user._id,
        companyId: invite.companyId,
      },
      {
        role: invite.role,
        status: "ACTIVE",
      },
      {
        upsert: true,
        new: true,
      },
    );

    // 6️⃣ Set active company if not already set
    if (!user.companyId) {
      user.companyId = invite.companyId;
      await user.save();
    }

    // 7️⃣ Mark invite as accepted
    invite.status = "ACCEPTED";
    await invite.save();

    // 8️⃣ Return email for auto-login
    return NextResponse.json({
      message: "Invite accepted successfully",
      email: user.email,
    });
  } catch (error) {
    console.error("Accept Invite Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
