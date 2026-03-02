import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Membership from "@/model/membership.model";
import TeamMember from "@/model/TeamMember";
import User from "@/model/user.model";
import mongoose from "mongoose";

export async function GET(req: Request) {
  await connectDB();
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const query = searchParams.get("q") || "";

  const companyId = session.user.companyId;
  const userId = session.user.id;
  const role = session.user.role;

  if (!companyId) {
    return NextResponse.json({ error: "No company" }, { status: 400 });
  }

  // 🔵 ADMIN → search all company users
  if (role === "ADMIN") {
    const memberships = await Membership.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    }).populate({
      path: "userId",
      match: {
        name: { $regex: query, $options: "i" },
      },
      select: "name email",
    });

    const users = memberships.map((m) => m.userId).filter(Boolean);

    return NextResponse.json(users);
  }

  // 🟡 MANAGER → search only team members
  if (role === "MANAGER") {
    const teamMembers = await TeamMember.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    }).populate({
      path: "teamId",
      match: { managerId: userId },
    });

    const userIds = teamMembers
      .filter((tm) => tm.teamId)
      .map((tm) => tm.userId);

    const users = await User.find({
      _id: { $in: userIds },
      name: { $regex: query, $options: "i" },
    }).select("name email");

    return NextResponse.json(users);
  }

  return NextResponse.json([]);
}
