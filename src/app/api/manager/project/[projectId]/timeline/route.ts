import { NextRequest, NextResponse } from "next/server";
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

    // ======================================
    // VERIFY PROJECT
    // ======================================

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

    // ======================================
    // LOAD PROJECT TASKS
    // ======================================

    const tasks = await Task.find({
      companyId,
      projectId: project._id,
      isArchived: false,
    });

    // ======================================
    // SUMMARY
    // ======================================

    const today = new Date();

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter((t) => t.status === "VERIFIED").length;

    const completion =
      totalTasks === 0 ? 0 : Math.round((completedTasks / totalTasks) * 100);

    const remainingDays = project.endDate
      ? Math.max(
          0,
          Math.ceil(
            (new Date(project.endDate).getTime() - today.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        )
      : 0;

    const summary = {
      started: project.startDate,
      target: project.endDate,
      remainingDays,
      completion,
    };

    // ======================================
    // TIMELINE
    // ======================================

    const timeline = [
      {
        title: "Project Created",
        date: project.createdAt,
        status: "completed",
      },
      {
        title: "Project Approved",
        date: project.updatedAt,
        status: "completed",
      },
      {
        title: "Development Started",
        date: project.startDate,
        status: "active",
      },
      {
        title: "Target Completion",
        date: project.endDate,
        status: "upcoming",
      },
    ];

    // ======================================
    // UPCOMING MILESTONES
    // ======================================

    const milestones = tasks
      .filter((task) => task.deadline && task.status !== "VERIFIED")
      .sort(
        (a, b) =>
          new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime(),
      )
      .slice(0, 5)
      .map((task) => {
        const days = Math.max(
          0,
          Math.ceil(
            (new Date(task.deadline!).getTime() - today.getTime()) /
              (1000 * 60 * 60 * 24),
          ),
        );

        return {
          name: task.title,
          days: `${days} Days Remaining`,
        };
      });

    // ======================================
    // DELAYS
    // ======================================

    const delays = tasks
      .filter(
        (task) =>
          task.deadline &&
          task.status !== "VERIFIED" &&
          new Date(task.deadline) < today,
      )
      .map((task) => {
        const lateDays = Math.ceil(
          (today.getTime() - new Date(task.deadline!).getTime()) /
            (1000 * 60 * 60 * 24),
        );

        return {
          title: task.title,
          impact: `+${lateDays} Days`,
        };
      });

    // ======================================
    // RETURN
    // ======================================

    return NextResponse.json(
      {
        summary,
        timeline,
        milestones,
        delays,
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
