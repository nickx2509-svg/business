import { NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import Task from "../../../../../model/task.model";

import TeamMember from "../../../../../model/TeamMember";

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

    const teamId = new mongoose.Types.ObjectId(id);

    // =====================================
    // TASK EVENTS
    // =====================================

    const tasks = await Task.find({
      assignedToTeamId: teamId,

      companyId: session.user.companyId,
    })
      .populate("assignedToUserId", "name")
      .sort({ updatedAt: -1 })
      .limit(10);

    // =====================================
    // MEMBER EVENTS
    // =====================================

    const members = await TeamMember.find({
      teamId,

      companyId: session.user.companyId,
    })
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .limit(5);

    // =====================================
    // ACTIVITY ARRAY
    // =====================================

    const activity: any[] = [];

    // =====================================
    // TASK ACTIVITY
    // =====================================

    for (const task of tasks) {
      let type = "TASK_UPDATED";

      if (task.status === "VERIFIED" || task.status === "CLOSED") {
        type = "TASK_COMPLETED";
      }

      if (task.status === "BLOCKED") {
        type = "BLOCKED";
      }

      if (task.status === "IN_FOCUS") {
        type = "TASK_STARTED";
      }

      activity.push({
        _id: task._id,

        type,

        title: task.title,

        user: (task.assignedToUserId as any)?.name || "Unknown User",

        createdAt: task.updatedAt,
      });
    }

    // =====================================
    // MEMBER ACTIVITY
    // =====================================

    for (const member of members) {
      activity.push({
        _id: member._id,

        type: "MEMBER_JOINED",

        title: "New member joined the team",

        user: (member.userId as any)?.name || "Unknown User",

        createdAt: member.createdAt,
      });
    }

    // =====================================
    // SORT ACTIVITY
    // =====================================

    activity.sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    // =====================================
    // STATS
    // =====================================

    const activeMembers = await TeamMember.countDocuments({
      teamId,
    });

    const completedTasks = await Task.countDocuments({
      assignedToTeamId: teamId,

      status: {
        $in: ["VERIFIED", "CLOSED"],
      },
    });

    const blockedTasks = await Task.countDocuments({
      assignedToTeamId: teamId,

      status: "BLOCKED",
    });

    // =====================================
    // RESPONSE
    // =====================================

    return NextResponse.json({
      stats: {
        totalEvents: activity.length,

        activeMembers,

        completedTasks,

        blockedTasks,
      },

      activity,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
