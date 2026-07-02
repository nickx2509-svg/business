import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Team from "../../../../../../model/team.model";
import Task from "../../../../../../model/task.model";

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
    console.log("TASK API HIT");
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const { teamId } = await params;

    // ==========================
    // VERIFY TEAM
    // ==========================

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

    // ==========================
    // TASKS
    // ==========================

    const tasks = await Task.find({
      companyId,
      assignedToTeamId: team._id,
      isArchived: false,
    })
      .populate("assignedToUserId", "name image")
      .sort({
        createdAt: -1,
      });

    // ==========================
    // KPI
    // ==========================

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
      (task) => task.status === "VERIFIED" || task.status === "CLOSED",
    ).length;

    const activeTasks = tasks.filter(
      (task) => task.status !== "VERIFIED" && task.status !== "CLOSED",
    ).length;

    // ==========================
    // FORMAT TASKS
    // ==========================

    const formattedTasks = tasks.map((task) => ({
      _id: task._id,

      title: task.title,

      assignee: task.assignedToUserId,

      priority: task.priority,

      status: task.status,

      progress: task.completionPercentage,

      dueDate: task.deadline,

      expectedMinutes: task.expectedMinutes,

      actualMinutes: task.actualMinutes,

      lastActivity: task.lastActivityAt,
    }));

    // ==========================
    // RETURN
    // ==========================

    return NextResponse.json(
      {
        summary: {
          totalTasks,

          activeTasks,

          completedTasks,
        },

        tasks: formattedTasks,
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
