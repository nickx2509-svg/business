import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Membership from "@/model/membership.model";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

export const GET = async (_req: NextRequest) => {
  try {
    // ===============================
    // 1️⃣ READ SESSION (ACTIVE CONTEXT)
    // ===============================
    const session = await auth();
    if (!session?.user?.companyId) {
      return NextResponse.json({ error: "No active company" }, { status: 401 });
    }

    const companyId = session.user.companyId;

    // ===============================
    // 2️⃣ CONNECT DB
    // ===============================
    await connectDB();

    // ===============================
    // 3️⃣ FETCH MEMBERS
    // ===============================
    const memberships = await Membership.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    })
      .sort({ createdAt: -1 })
      .populate("userId", "name email image status createdAt");

    // ===============================
    // 4️⃣ SHAPE RESPONSE
    // ===============================
    const members = memberships.map((m) => ({
      _id: m._id,
      role: m.role,
      status: m.status,
      joinedAt: m.createdAt,
      user: m.userId,
    }));

    return NextResponse.json({ members });
  } catch (error) {
    console.error("/api/membership error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
};
