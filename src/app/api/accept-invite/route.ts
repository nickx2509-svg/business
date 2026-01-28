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
        { error: "All fileds must required" },
        { status: 400 },
      );
    }
    // Find invite Token
    const invite = await Invite.findOne({ token });
    if (!invite) {
      return NextResponse.json(
        { error: "Token already sended" },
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

    const user = await User.findOne({ email: invite.email });
    if (user) {
      return NextResponse.json(
        { error: "With this email user already exist" },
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
    return NextResponse.json({ message: "Invite accepted successfully" });
  } catch (error) {
    console.error("Accept Invite Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
