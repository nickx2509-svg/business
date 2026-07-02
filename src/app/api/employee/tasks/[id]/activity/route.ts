import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Task from "../../../../../../model/task.model";
import TaskEvent from "../../../../../../model/taskEvent";
import User from "../../../../../../model/user.model";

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

    // VERIFY TASK

    const task = await Task.findOne({
      _id: id,

      companyId: session.user.companyId,

      isArchived: false,
    });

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

    // EVENTS

    const events = await TaskEvent.find({
      taskId: id,
    })
      .sort({
        createdAt: -1,
      })
      .populate({
        path: "userId",

        model: User,

        select: "name image",
      })
      .lean();

    // STATS

    const totalEvents = events.length;

    const focusSessions = events.filter(
      (e) => e.type === "TASK_STARTED" || e.type === "TASK_FOCUS_STOPPED",
    ).length;

    const proofUploads = events.filter(
      (e) => e.type === "TASK_PROOF_ADDED",
    ).length;

    const managerReviews = events.filter(
      (e) => e.type === "TASK_VERIFIED" || e.type === "TASK_REJECTED",
    ).length;

    // TODAY EVENTS

    const startOfDay = new Date();

    startOfDay.setHours(0, 0, 0, 0);

    const todayEvents = events.filter(
      (e) => e.createdAt && new Date(e.createdAt) >= startOfDay,
    );

    // FOCUS MINUTES

    const focusMinutes = task.actualMinutes || 0;

    return NextResponse.json({
      success: true,

      stats: {
        totalEvents,

        focusSessions,

        proofUploads,

        managerReviews,
      },

      today: {
        focusMinutes,

        workflowActions: todayEvents.length,

        currentState: task.status,
      },

      activity: events,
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
