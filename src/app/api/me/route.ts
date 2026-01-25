import { NextRequest, NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { auth } from "@/auth";
import User from "@/model/user.model";
export const GET = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json({ error: "UnAuthorised" }, { status: 400 });
    }
    const userId = session?.user?._id;
    await connectDB();
    const user = await User.findById(userId).select(
      "_id name email image role status companyId createdAt",
    );
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 201 });
    }
    return NextResponse.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      status: user.status,
      image: user.image,
      createdAt: user.createdAt,
      companyId: user.companyId,
    });
  } catch (error) {
    console.log("Get/api/me Error found : ", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
