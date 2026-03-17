// app/api/reports/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import Task from "@/model/task.model";
import TeamMember from "@/model/TeamMember";
import Team from "@/model/team.model";
void Team;

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const role = session.user.role;

    let tasks: any[] = [];

    if (role === "EMPLOYEE") {
      tasks = await Task.find({
        companyId,
        assignedToUserId: new mongoose.Types.ObjectId(userId),
        isArchived: false,
      })
        .populate("assignedToUserId", "name email")
        .populate("createdByUserId", "name")
        .sort({ createdAt: -1 })
        .lean();
    }

    if (role === "MANAGER") {
      const teamMembers = await TeamMember.find({ companyId }).populate(
        "teamId userId",
      );

      const myMemberIds = (teamMembers as any[])
        .filter((m) => m.teamId?.managerId?.toString() === userId)
        .map((m) => m.userId._id);

      tasks = await Task.find({
        companyId,
        assignedToUserId: { $in: myMemberIds },
        isArchived: false,
      })
        .populate("assignedToUserId", "name email")
        .populate("createdByUserId", "name")
        .sort({ createdAt: -1 })
        .lean();
    }

    if (role === "ADMIN") {
      tasks = await Task.find({
        companyId,
        isArchived: false,
      })
        .populate("assignedToUserId", "name email")
        .populate("createdByUserId", "name")
        .sort({ createdAt: -1 })
        .lean();
    }

    // format for frontend
    const formatted = tasks.map((t: any) => ({
      _id: t._id.toString(),
      title: t.title,
      status: t.status,
      priority: t.priority,
      assignedTo: t.assignedToUserId?.name ?? "Unassigned",
      createdBy: t.createdByUserId?.name ?? "Unknown",
      deadline: t.deadline
        ? new Date(t.deadline).toLocaleDateString("en-US", {
            day: "numeric",
            month: "short",
            year: "numeric",
          })
        : "—",
      createdAt: new Date(t.createdAt).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      proofRequired: t.proofRequired ? "Yes" : "No",
    }));

    return NextResponse.json({ tasks: formatted }, { status: 200 });
  } catch (error) {
    console.log("GET /api/reports ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
