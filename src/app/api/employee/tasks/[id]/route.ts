import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import Project from "../../../../../model/project.model";
import Team from "../../../../../model/team.model";
import User from "../../../../../model/user.model";
import TaskEvent from "../../../../../model/taskEvent";

type Params = {
  params: Promise<{
    id: string;
  }>;
};

export async function GET(req: NextRequest, { params }: Params) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const { id } = await params;

    const task = await Task.findOne({
      _id: id,

      companyId: session.user.companyId,

      isArchived: false,
    })
      .populate({
        path: "projectId",

        model: Project,

        select: "title status priority",
      })
      .populate({
        path: "assignedToTeamId",

        model: Team,

        select: "name",
      })
      .populate({
        path: "assignedToUserId",

        model: User,

        select: "name email image",
      })
      .lean();

    if (!task) {
      return NextResponse.json(
        {
          success: false,
          message: "Task not found",
        },
        {
          status: 404,
        },
      );
    }

    // TASK EVENTS

    const events = await TaskEvent.find({
      taskId: task._id,
    })
      .sort({
        createdAt: -1,
      })
      .limit(20)
      .populate({
        path: "userId",

        model: User,

        select: "name image",
      })
      .lean();

    // PROGRESS %

    let progress = 0;

    if (task.status === "QUEUED") progress = 10;

    if (task.status === "COMMITTED") progress = 35;

    if (task.status === "IN_FOCUS") progress = 65;

    if (task.status === "PROOF_SUBMITTED") progress = 85;

    if (task.status === "VERIFIED") progress = 100;

    // TIME LEFT

    let remainingMinutes = null;

    if (task.deadline) {
      remainingMinutes = Math.max(
        0,
        Math.floor(
          (new Date(task.deadline).getTime() - Date.now()) / 1000 / 60,
        ),
      );
    }

    return NextResponse.json({
      success: true,

      task: {
        ...task,

        progress,

        remainingMinutes,

        activity: events,
      },
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        success: false,
        message: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
}
