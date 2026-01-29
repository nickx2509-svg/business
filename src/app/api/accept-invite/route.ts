import connectDB from "@/lib/db";
import Invite from "@/model/invite.model";
import User from "@/model/user.model";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (req: NextRequest) => {
  try {
    await connectDB();

    const { token, name, password } = await req.json();

    if (!token || !name || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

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

    const existingUser = await User.findOne({ email: invite.email });
    if (existingUser) {
      return NextResponse.json(
        { error: "User with this email already exists" },
        { status: 400 },
      );
    }

    const newUser = await User.create({
      name,
      email: invite.email,
      password,
      role: invite.role,
      companyId: invite.companyId,
      status: "ACTIVE",
    });

    invite.status = "ACCEPTED";
    await invite.save();

    // ✅ IMPORTANT: return email for auto-login
    return NextResponse.json({
      message: "Invite accepted successfully",
      email: newUser.email,
    });
  } catch (error) {
    console.error("Accept Invite Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
