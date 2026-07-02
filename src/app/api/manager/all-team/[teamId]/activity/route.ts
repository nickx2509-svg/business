import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Team from "../../../../../../model/team.model";
import Task from "../../../../../../model/task.model";
import TaskEvent from "../../../../../../model/taskEvent";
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

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { teamId } = await params;

    // ==========================
    // VERIFY TEAM
    // ==========================

    const team = await Team.findOne({
      _id: teamId,
      companyId,
      managerId,
      status: "ACTIVE",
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
    // TEAM TASK IDS
    // ==========================

    const taskIds = await Task.find({
      companyId,
      assignedToTeamId: team._id,
      isArchived: false,
    }).distinct("_id");

    // ==========================
    // ACTIVITY FEED
    // ==========================

    const activities = await TaskEvent.find({
      companyId,
      taskId: {
        $in: taskIds,
      },
    })
      .populate("userId", "name image")
      .populate("taskId", "title")
      .sort({
        createdAt: -1,
      })
      .limit(50);

    // ==========================
    // TODAY
    // ==========================

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    const todayCount = await TaskEvent.countDocuments({
      companyId,
      taskId: {
        $in: taskIds,
      },
      createdAt: {
        $gte: today,
      },
    });

    // ==========================
    // THIS WEEK
    // ==========================

    const week = new Date();

    week.setDate(week.getDate() - 7);

    const weekCount = await TaskEvent.countDocuments({
      companyId,
      taskId: {
        $in: taskIds,
      },
      createdAt: {
        $gte: week,
      },
    });

    // ==========================
    // CRITICAL EVENTS
    // ==========================

    const criticalEvents = await TaskEvent.countDocuments({
      companyId,
      taskId: {
        $in: taskIds,
      },
      type: {
        $in: [
          "TASK_BLOCKED",
          "TASK_REJECTED",
          "AI_RISK_FLAGGED",
          "TASK_LATE_TRIGGERED",
        ],
      },
    });

    // ==========================
    // FORMAT DATA
    // ==========================

    const formattedActivities = activities.map((item) => ({
      id: item._id,

      title: item.taskId?.title || "Task",

      description: item.message,

      actor: item.userId?.name || "System",

      type: item.type,

      createdAt: item.createdAt,
    }));

    // ==========================
    // RETURN
    // ==========================

    return NextResponse.json(
      {
        today: todayCount,

        thisWeek: weekCount,

        criticalEvents,

        activities: formattedActivities,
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
