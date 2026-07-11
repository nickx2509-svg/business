// app/api/me/route.ts

import { NextResponse } from "next/server";
import { auth } from "../../../auth";
import connectDB from "../../../lib/db";
import User from "../../../model/user.model";
import Membership from "../../../model/membership.model";

export const GET = async () => {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    // ✅ Fetch USER (identity)
    const user = await User.findById(session.user.id).select(
      "_id name email image status createdAt",
    );

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // ✅ Fetch MEMBERSHIP (authority)
    const membership = await Membership.findOne({
      userId: user._id,
      companyId: session.user.companyId,
      status: "ACTIVE",
    });

    if (!membership) {
      return NextResponse.json({ error: "Not a member" }, { status: 403 });
    }

    // ✅ Response
    return NextResponse.json({
      _id: user._id,
      name: user.name, // 👈 SHOULD BE PERSON NAME
      email: user.email,
      image: user.image,
      status: user.status,
      role: membership.role,
      companyId: membership.companyId,
      createdAt: user.createdAt,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
