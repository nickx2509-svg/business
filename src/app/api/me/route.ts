import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Membership from "@/model/membership.model";
import User from "@/model/user.model";
import { NextResponse } from "next/server";

export const GET = async () => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const user = await User.findById(session.user.id).select(
      "_id name email status image createdAt",
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const member = await Membership.findOne({
      userId: user._id,
      companyId: session.user.companyId,
      role: session.user.role,
    });
    if (!member) {
      return NextResponse.json(
        { error: "Memeber is not found" },
        { status: 400 },
      );
    }

    return NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      status: user.status,
      image: user.image,
      createdAt: user.createdAt,
      // come from membership
      role: member.role,
      companyId: member.companyId,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
