import { NextResponse } from "next/server";

import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Team from "../../../../../model/team.model";
import TeamMember from "../../../../../model/TeamMember";
import Task from "../../../../../model/task.model";
import User from "../../../../../model/user.model";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(id),
      companyId: new mongoose.Types.ObjectId(session.user.companyId),
    });

    if (!team) {
      return NextResponse.json({ error: "Team not found" }, { status: 404 });
    }

    // TOTAL MEMBERS

    const totalMembers = await TeamMember.countDocuments({
      teamId: team._id,
    });

    // ACTIVE TASKS

    const activeTasks = await Task.countDocuments({
      assignedToTeamId: team._id,
      status: {
        $in: ["QUEUED", "COMMITTED", "IN_FOCUS"],
      },
    });

    // BLOCKED TASKS

    const blockedTasks = await Task.countDocuments({
      assignedToTeamId: team._id,
      status: "BLOCKED",
    });

    // COMPLETED TASKS

    const completedTasks = await Task.countDocuments({
      assignedToTeamId: team._id,
      status: {
        $in: ["VERIFIED", "CLOSED"],
      },
    });

    // PRODUCTIVITY

    const productivity =
      completedTasks + activeTasks === 0
        ? 0
        : Math.round(
            (completedTasks / (completedTasks + activeTasks + blockedTasks)) *
              100,
          );

    // HEALTH STATUS

    let health = "Healthy";

    if (blockedTasks >= 5) {
      health = "Needs Attention";
    }

    if (productivity < 50) {
      health = "Critical";
    }

    // RECENT EXECUTION TASKS

    const recentTasks = await Task.find({
      assignedToTeamId: team._id,
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("title status description");

    const manager = await User.findById(team.managerId).select("name");

    return NextResponse.json({
      _id: team._id,

      name: team.name,

      description: team.description,

      manager: manager?.name || "Unknown Manager",

      status: health,

      members: totalMembers,

      activeTasks,

      completedTasks,

      blockedTasks,

      productivity,

      recentTasks,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
