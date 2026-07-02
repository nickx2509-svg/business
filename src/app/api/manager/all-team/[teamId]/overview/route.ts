import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import User from "../../../../../../model/user.model";
import TeamMember from "../../../../../../model/TeamMember";
import Task from "../../../../../../model/task.model";
import TaskEvent from "../../../../../../model/taskEvent";
import Team from "../../../../../../model/team.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      teamId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const { teamId } = await params;

    // ====================================
    // VERIFY TEAM
    // ====================================

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(teamId),
      companyId,
    });

    if (!team) {
      return NextResponse.json(
        {
          message: "Team not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ====================================
    // TEAM MANAGER
    // ====================================

    const manager = await User.findById(team.managerId).select("name image");

    // ====================================
    // MEMBER COUNT
    // ====================================

    const members = await TeamMember.countDocuments({
      companyId,
      teamId: team._id,
    });

    // ====================================
    // TASK COUNTS
    // ====================================

    const totalTasks = await Task.countDocuments({
      companyId,
      assignedToTeamId: team._id,
      isArchived: false,
    });

    const completedTasks = await Task.countDocuments({
      companyId,
      assignedToTeamId: team._id,
      status: "VERIFIED",
      isArchived: false,
    });

    const activeTasks = await Task.countDocuments({
      companyId,
      assignedToTeamId: team._id,
      status: {
        $in: ["QUEUED", "COMMITTED", "IN_FOCUS", "PROOF_SUBMITTED"],
      },
      isArchived: false,
    });

    const overdueTasks = await Task.countDocuments({
      companyId,
      assignedToTeamId: team._id,
      deadline: {
        $lt: new Date(),
      },
      status: {
        $nin: ["VERIFIED", "CLOSED"],
      },
      isArchived: false,
    });

    // ====================================
    // COMPLETION RATE
    // ====================================

    const completionRate =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    // ====================================
    // HEALTH
    // ====================================

    let health = "Healthy";

    if (overdueTasks >= 5) {
      health = "Critical";
    } else if (overdueTasks >= 2) {
      health = "Needs Attention";
    } else if (completionRate < 60) {
      health = "At Risk";
    }

    // ====================================
    // LAST ACTIVITY
    // ====================================

    const latestTask = await Task.findOne({
      companyId,
      assignedToTeamId: team._id,
    })
      .sort({ lastActivityAt: -1 })
      .select("lastActivityAt");

    // ====================================
    // RECENT ACTIVITIES
    // ====================================

    const taskIds = await Task.find({
      companyId,
      assignedToTeamId: team._id,
    }).distinct("_id");

    const activities = await TaskEvent.find({
      companyId,
      taskId: {
        $in: taskIds,
      },
    })
      .populate("userId", "name image")
      .sort({
        createdAt: -1,
      })
      .limit(10);

    // ====================================
    // RETURN
    // ====================================

    return NextResponse.json(
      {
        team: {
          _id: team._id,

          name: team.name,

          description: team.description,

          manager,

          status: team.status,

          createdAt: team.createdAt,

          lastActivity: latestTask?.lastActivityAt || null,

          members,

          activeTasks,

          overdueTasks,

          completedTasks,

          totalTasks,

          completionRate,

          health,
        },

        activities,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}
