import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Team from "../../../../model/team.model";
import TeamMember from "../../../../model/TeamMember";
import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (session.user.role !== "MANAGER") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const teams = await Team.find({
      companyId,
      managerId: new mongoose.Types.ObjectId(session.user.id),
    })
      .populate("managerId", "name")
      .sort({ createdAt: -1 });

    const result = await Promise.all(
      teams.map(async (team: any) => {
        const membersCount = await TeamMember.countDocuments({
          teamId: team._id,
        });

        const activeTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
          status: {
            $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "BLOCKED"],
          },
        });

        const completedTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
          status: "VERIFIED",
        });

        const overdueTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
          deadline: {
            $lt: new Date(),
          },
          status: {
            $nin: ["VERIFIED", "CLOSED"],
          },
        });

        const totalTasks = await Task.countDocuments({
          assignedToTeamId: team._id,
        });

        const completionRate =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        let health = "Healthy";

        if (overdueTasks >= 5) {
          health = "Needs Attention";
        } else if (overdueTasks >= 2) {
          health = "Stable";
        }

        const lastTask = await Task.findOne({
          assignedToTeamId: team._id,
        }).sort({
          lastActivityAt: -1,
        });

        return {
          id: team._id.toString(),

          name: team.name,

          manager: team.managerId?.name || "Unknown Manager",

          teamLead: team.managerId?.name || "Unknown",

          department: team.description || "General Team",

          createdAt: team.createdAt?.toLocaleDateString() || "",

          members: membersCount,

          status: team.status,

          health,

          totalTasks,

          completedTasks,

          activeTasks,

          overdueTasks,

          completionRate,

          lastActivity:
            lastTask?.lastActivityAt?.toLocaleString() || "No Activity",
        };
      }),
    );
    console.log(JSON.stringify(result, null, 2));
    return NextResponse.json(result);
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        error: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
