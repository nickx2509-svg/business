import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import Team from "@/model/team.model";
import TeamMember from "@/model/TeamMember";
import Task from "@/model/task.model";
import Membership from "@/model/membership.model";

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

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);

    const totalEmployees = await Membership.countDocuments({
      companyId,
      role: "EMPLOYEE",
    });

    const tasksToday = await Task.countDocuments({
      companyId,
      createdAt: { $gte: todayStart },
      isArchived: false,
    });

    const verifiedToday = await Task.countDocuments({
      companyId,
      status: "VERIFIED",
      updatedAt: { $gte: todayStart },
    });

    const pendingProofs = await Task.countDocuments({
      companyId,
      status: "PROOF_SUBMITTED",
      isArchived: false,
    });

    const overdue = await Task.countDocuments({
      companyId,
      deadline: { $lt: new Date() },
      status: { $nin: ["VERIFIED", "CLOSED"] },
      isArchived: false,
    });

    const activeNow = await Task.countDocuments({
      companyId,
      status: "IN_FOCUS",
      isArchived: false,
    });

    const allTeams = await Team.find({ companyId }).populate(
      "managerId",
      "name",
    );

    const teams = await Promise.all(
      allTeams.map(async (team: any) => {
        const memberCount = await TeamMember.countDocuments({
          teamId: team._id,
          companyId,
        });

        const members = await TeamMember.find({
          teamId: team._id,
          companyId,
        }).select("userId");

        const memberIds = members.map((m: any) => m.userId);

        const activeTasks = await Task.countDocuments({
          companyId,
          assignedToUserId: { $in: memberIds },
          status: {
            $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
          },
          isArchived: false,
        });

        const pendingProofsCount = await Task.countDocuments({
          companyId,
          assignedToUserId: { $in: memberIds },
          status: "PROOF_SUBMITTED",
          isArchived: false,
        });

        return {
          _id: team._id.toString(),
          name: team.name,
          managerName: team.managerId?.name ?? "No manager",
          memberCount,
          activeTasks,
          pendingProofs: pendingProofsCount,
        };
      }),
    );

    return NextResponse.json(
      {
        stats: {
          totalEmployees,
          activeNow,
          tasksToday,
          verifiedToday,
          pendingProofs,
          overdue,
        },
        teams,
      },
      { status: 200 },
    );
  } catch (error) {
    console.log("GET /api/admin/overview ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
