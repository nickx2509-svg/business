// app/api/admin/employees/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import Membership from "@/model/membership.model";
import TeamMember from "@/model/TeamMember";
import Task from "@/model/task.model";
import Team from "@/model/team.model";

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    // get all memberships with user info
    const memberships = await Membership.find({ companyId })
      .populate("userId", "name email")
      .sort({ createdAt: -1 });

    const employees = await Promise.all(
      memberships.map(async (m: any) => {
        if (!m.userId) return null;

        // find which team this user belongs to
        const teamMember = await TeamMember.findOne({
          userId: m.userId._id,
          companyId,
        }).populate("teamId", "name");

        // count active tasks
        const activeTasks = await Task.countDocuments({
          assignedToUserId: m.userId._id,
          companyId,
          status: {
            $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
          },
          isArchived: false,
        });

        // is currently in focus
        const inFocus = await Task.exists({
          assignedToUserId: m.userId._id,
          companyId,
          status: "IN_FOCUS",
        });

        return {
          _id: m._id.toString(),
          userId: m.userId._id.toString(),
          name: m.userId.name ?? "Unknown",
          email: m.userId.email ?? "",
          role: m.role,
          teamName: (teamMember as any)?.teamId?.name ?? null,
          activeTasks,
          isActive: !!inFocus,
        };
      }),
    );

    // filter out nulls
    const filtered = employees.filter(Boolean);

    return NextResponse.json({ employees: filtered }, { status: 200 });
  } catch (error) {
    console.log("GET /api/admin/employees ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

// PATCH — disable or re-enable a member
export async function PATCH(req: Request) {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id || session.user.role !== "ADMIN") {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ message: "userId required" }, { status: 400 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const membership = await Membership.findOne({
      companyId,
      userId: new mongoose.Types.ObjectId(userId),
    });

    if (!membership) {
      return NextResponse.json(
        { message: "Member not found" },
        { status: 404 },
      );
    }

    // toggle disabled field
    membership.isDisabled = !membership.isDisabled;
    await membership.save();

    return NextResponse.json({
      message: membership.isDisabled ? "Member disabled" : "Member enabled",
      isDisabled: membership.isDisabled,
    });
  } catch (error) {
    console.log("PATCH /api/admin/employees ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
