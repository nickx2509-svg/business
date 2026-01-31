import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Membership from "@/model/membership.model";
import { NextRequest, NextResponse } from "next/server";

export const GET = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session || !session?.user?.companyId) {
      return NextResponse.json(
        { error: "unAuthorised request" },
        { status: 400 },
      );
    }
    await connectDB();
    const company = session.user.companyId;
    const currentMember = await Membership.find({
      companyId: company,
    })
      .sort({ createdAt: -1 })
      .populate("userId", "name email role createdAt status");

    const members = currentMember.map((m) => ({
      _id: m._id,
      user: m.userId,
      role: m.role,
      joinedAt: m.createdAt,
      status: m.status,
    }));
    console.log("SESSION:", session.user);

    return NextResponse.json({ members });
  } catch (error) {
    console.log("Error found in Membership api", error);
    return NextResponse.json(
      { error: "Internal server Error" },
      { status: 500 },
    );
  }
};
