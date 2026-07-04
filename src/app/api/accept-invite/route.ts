// api/accept-invite/route.ts

import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../lib/db";
import Invite from "../../../model/invite.model";
import User from "../../../model/user.model";
import TeamMember from "../../../model/TeamMember";
import Membership from "../../../model/membership.model";

export const POST = async (req: NextRequest) => {
  try {
    // ===============================
    // 1️⃣ CONNECT DATABASE
    // ===============================
    await connectDB();

    // ===============================
    // 2️⃣ REQUEST BODY
    // ===============================
    const { token, name, password } = await req.json();

    if (!token || !name || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 },
      );
    }

    // ===============================
    // 3️⃣ FIND INVITE
    // ===============================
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
      return NextResponse.json({ error: "Invite expired" }, { status: 400 });
    }

    // ===============================
    // 4️⃣ FIND OR CREATE USER
    // ===============================
    let user = await User.findOne({ email: invite.email });

    if (!user) {
      user = await User.create({
        name,
        email: invite.email,
        password,
        status: "ACTIVE",
        companyId: invite.companyId,
      });
    }

    if (!user?._id) {
      throw new Error("User creation failed");
    }

    // ===============================
    // 5️⃣ CREATE / ACTIVATE MEMBERSHIP
    // ===============================
    console.log("INVITE TEAMID CHEACK");
    console.log(invite.teamId);

    await Membership.findOneAndUpdate(
      {
        userId: user._id,
        companyId: invite.companyId,
      },
      {
        role: invite.role,
        jobTitle: invite.jobTitle,
        departmentId: invite.departmentId ?? null,
        status: "ACTIVE",
      },
      {
        upsert: true,
        new: true,
        setDefaultsOnInsert: true,
      },
    );

    if (invite.teamId) {
      await TeamMember.findOneAndUpdate(
        {
          companyId: invite.companyId,
          teamId: invite.teamId,
          userId: user._id,
        },
        {
          companyId: invite.companyId,
          teamId: invite.teamId,
          userId: user._id,
          jobTitle: invite.jobTitle,
        },
        {
          upsert: true,
          new: true,
          setDefaultsOnInsert: true,
        },
      );
    }
    // ===============================
    // 6️⃣ MARK INVITE AS ACCEPTED
    // ===============================
    invite.status = "ACCEPTED";
    await invite.save();

    // ===============================
    // 7️⃣ RESPONSE
    // ===============================
    return NextResponse.json({
      message: "Invite accepted successfully",
      email: user.email,
      companyId: invite.companyId.toString(), // ✅ IMPORTANT
      role: invite.role,
    });
  } catch (error) {
    console.error("❌ ACCEPT INVITE ERROR:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
