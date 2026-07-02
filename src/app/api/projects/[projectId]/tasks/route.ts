import { NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";

import Task from "../../../../../model/task.model";
import User from "../../../../../model/user.model";
import Team from "../../../../../model/team.model";

export async function GET(
  req: Request,
  context: {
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

    const { projectId } = await context.params;

    // ==========================================
    // GET TASKS
    // ==========================================

    const tasks = await Task.find({
      companyId: new mongoose.Types.ObjectId(companyId),

      projectId: new mongoose.Types.ObjectId(projectId),

      isArchived: false,
    })
      .populate("assignedToUserId", "name")
      .populate("assignedToTeamId", "name")
      .sort({ createdAt: -1 })
      .lean();

    // ==========================================
    // STATS
    // ==========================================

    const totalTasks = tasks.length;

    const inFocusTasks = tasks.filter(
      (t: any) => t.status === "IN_FOCUS",
    ).length;

    const blockedTasks = tasks.filter(
      (t: any) => t.status === "BLOCKED",
    ).length;

    const completedTasks = tasks.filter(
      (t: any) => t.status === "VERIFIED" || t.status === "CLOSED",
    ).length;

    const reviewTasks = tasks.filter(
      (t: any) => t.status === "PROOF_SUBMITTED",
    ).length;

    // ==========================================
    // FORMAT TASKS
    // ==========================================

    const formattedTasks = tasks.map((task: any) => ({
      _id: task._id,

      title: task.title,

      description: task.description,

      priority: task.priority,

      status: task.status,

      assignee: task.assignedToUserId?.name || "Unassigned",

      team: task.assignedToTeamId?.name || "No Team",

      deadline: task.deadline
        ? new Date(task.deadline).toLocaleDateString()
        : "No Deadline",

      createdAt: task.createdAt,
    }));

    return NextResponse.json(
      {
        stats: {
          totalTasks,
          inFocusTasks,
          blockedTasks,
          completedTasks,
          reviewTasks,
        },

        tasks: formattedTasks,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log("GET PROJECT TASKS ERROR:", error);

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
