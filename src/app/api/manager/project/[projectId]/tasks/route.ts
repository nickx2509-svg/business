import { NextResponse, NextRequest } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import Task from "../../../../../../model/task.model";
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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // ===========================
    // VERIFY PROJECT
    // ===========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ===========================
    // GET PROJECT TASKS
    // ===========================

    const tasks = await Task.find({
      companyId,
      projectId: project._id,
      isArchived: false,
    })
      .populate("assignedToUserId", "name")
      .sort({
        createdAt: -1,
      });

    // ===========================
    // SUMMARY
    // ===========================

    const totalTasks = tasks.length;

    const completed = tasks.filter((t) => t.status === "COMPLETED").length;

    const active = tasks.filter(
      (t) => t.status === "IN_PROGRESS" || t.status === "TODO",
    ).length;

    const blocked = tasks.filter((t) => t.status === "BLOCKED").length;

    const dueSoon = tasks.filter((t) => {
      if (!t.dueDate) return false;

      const diff = new Date(t.dueDate).getTime() - Date.now();

      return diff <= 7 * 24 * 60 * 60 * 1000;
    }).length;

    // ===========================
    // FORMAT TASKS
    // ===========================

    const formatted = tasks.map((task) => ({
      _id: task._id,

      title: task.title,

      assignee: task.assignedToUserId?.name || "Unassigned",

      priority: task.priority,

      status: task.status,

      dueDate: task.dueDate,

      progress: task.progress,
    }));

    return NextResponse.json(
      {
        summary: {
          totalTasks,
          completed,
          active,
          blocked,
        },

        managerAttention: {
          blocked,
          dueSoon,
          completed,
        },

        tasks: formatted,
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
