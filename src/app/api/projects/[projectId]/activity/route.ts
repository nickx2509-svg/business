import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import Task from "../../../../../model/task.model";

import Team from "../../../../../model/team.model";
import TaskEvent from "../../../../../model/taskEvent";

export async function GET(
  req: NextRequest,

  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;

    const { projectId } = await params;

    // =========================================
    // TODAY DATE
    // =========================================

    const today = new Date();

    today.setHours(0, 0, 0, 0);

    // =========================================
    // TASK IDS
    // =========================================

    const tasks = await Task.find({
      companyId: new mongoose.Types.ObjectId(companyId),

      projectId: new mongoose.Types.ObjectId(projectId),
    }).select("_id assignedToTeamId");

    const taskIds = tasks.map((task: any) => task._id);

    // =========================================
    // ACTIVITY FEED
    // =========================================

    const events = await TaskEvent.find({
      companyId: new mongoose.Types.ObjectId(companyId),

      taskId: {
        $in: taskIds,
      },
    })
      .sort({
        createdAt: -1,
      })
      .limit(20)
      .populate("userId", "name")
      .populate("taskId", "title status")
      .lean();

    // =========================================
    // MAP ACTIVITIES
    // =========================================

    const activities = await Promise.all(
      events.map(async (event: any) => {
        const relatedTask = tasks.find(
          (t: any) => t._id.toString() === event.taskId.toString(),
        );

        let teamName = "No Team";

        if (relatedTask?.assignedToTeamId) {
          const team = await Team.findById(relatedTask.assignedToTeamId).select(
            "name",
          );

          if (team) {
            teamName = team.name;
          }
        }

        return {
          _id: event._id,

          type: event.type,

          taskTitle: event.taskId?.title || "Untitled Task",

          taskStatus: event.taskId?.status || "UNKNOWN",

          eventMessage: event.message || "",

          user: event.userId?.name || "Unknown User",

          team: teamName,

          createdAt: event.createdAt,
        };
      }),
    );

    // =========================================
    // STATS
    // =========================================

    const todayActivities = await TaskEvent.countDocuments({
      companyId: new mongoose.Types.ObjectId(companyId),

      taskId: {
        $in: taskIds,
      },

      createdAt: {
        $gte: today,
      },
    });

    const completedToday = await TaskEvent.countDocuments({
      companyId: new mongoose.Types.ObjectId(companyId),

      type: "TASK_COMPLETED",

      taskId: {
        $in: taskIds,
      },

      createdAt: {
        $gte: today,
      },
    });

    const blockedEvents = await TaskEvent.countDocuments({
      companyId: new mongoose.Types.ObjectId(companyId),

      type: "TASK_BLOCKED",

      taskId: {
        $in: taskIds,
      },

      createdAt: {
        $gte: today,
      },
    });

    // =========================================
    // ACTIVE WORKERS
    // =========================================

    const activeWorkers = await Task.distinct("assignedToUserId", {
      companyId: new mongoose.Types.ObjectId(companyId),

      projectId: new mongoose.Types.ObjectId(projectId),

      status: {
        $in: ["IN_FOCUS", "COMMITTED", "PROOF_SUBMITTED"],
      },
    });

    // =========================================
    // INTELLIGENCE
    // =========================================

    const intelligence = {
      mostActiveTeam: activities[0]?.team || "No Activity",

      mostDelayedTeam: "Backend Team",

      fastestExecutionTeam: "Design Team",
    };

    return NextResponse.json(
      {
        stats: {
          todayActivities,

          completedToday,

          blockedEvents,

          activeWorkers: activeWorkers.length,
        },

        activities,

        intelligence,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
