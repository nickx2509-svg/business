import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";
import Task from "../../../../model/task.model";
import TaskEvent from "../../../../model/taskEvent";
export const GET = async (req: NextRequest) => {
  try {
    await connectDB();
    const session = await auth();
    console.log("ADMIN DASHBOARD SESSION:");
    console.log(session);
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { error: "Unauthorized access." },
        { status: 401 },
      );
    }

    const objectId = new mongoose.Types.ObjectId(companyId);

    const [queued, committed, inFocus, proofSubmitted, blocked] =
      await Promise.all([
        Task.countDocuments({
          companyId: objectId,
          status: "QUEUED",
          isArchived: false,
        }),
        Task.countDocuments({
          companyId: objectId,
          status: "COMMITTED",
          isArchived: false,
        }),
        Task.countDocuments({
          companyId: objectId,
          status: "IN_FOCUS",
          isArchived: false,
        }),
        Task.countDocuments({
          companyId: objectId,
          status: "PROOF_SUBMITTED",
          isArchived: false,
        }),
        Task.countDocuments({
          companyId: objectId,
          status: "BLOCKED",
          isArchived: false,
        }),
      ]);

    // PENDING REVIEW CARD

    const pendingReview = await Task.countDocuments({
      companyId: objectId,
      status: "PROOF_SUBMITTED",
      isArchived: false,
    });

    // TEAM PERFORMANCE CARD

    const totalTask = await Task.countDocuments({
      companyId: objectId,
      isArchived: false,
    });

    const completedTasks = await Task.countDocuments({
      companyId: objectId,
      status: "VERIFIED",
      isArchived: false,
    });

    const completionRate =
      totalTask === 0 ? 0 : Math.round((completedTasks / totalTask) * 100);

    // TODAY ACTIVITY CARD

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date();
    endOfToday.setHours(23, 59, 59, 999);

    const [createdToday, completedToday, focusStartedToday] = await Promise.all(
      [
        Task.countDocuments({
          companyId: objectId,
          createdAt: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        }),

        TaskEvent.countDocuments({
          companyId: objectId,
          type: "TASK_VERIFIED",
          createdAt: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        }),

        TaskEvent.countDocuments({
          companyId: objectId,
          type: "TASK_STARTED",
          createdAt: {
            $gte: startOfToday,
            $lte: endOfToday,
          },
        }),
      ],
    );

    let taskInsight;

    if (blocked > 0) {
      taskInsight = {
        text: `${blocked} blocked tasks`,
        type: "danger",
      };
    } else if (inFocus > 0) {
      taskInsight = {
        text: `${inFocus} tasks being worked on`,
        type: "success",
      };
    } else if (queued > 0) {
      taskInsight = {
        text: `${queued} waiting to start`,
        type: "warning",
      };
    } else if (pendingReview > 0) {
      taskInsight = {
        text: `${pendingReview} pending review`,
        type: "warning",
      };
    } else if (committed > 0) {
      taskInsight = {
        text: `${committed} committed tasks`,
        type: "info",
      };
    } else {
      taskInsight = {
        text: "No active tasks",
        type: "neutral",
      };
    }

    return NextResponse.json({
      taskStatus: {
        queued,
        committed,
        inFocus,
        proofSubmitted,
        blocked,
      },
      taskInsight,

      pendingReview: {
        total: pendingReview,
      },

      teamPerformance: {
        totalTask,
        completedTasks,
        completionRate,
      },

      todayActivity: {
        createdToday,
        completedToday,
        focusStartedToday,
      },
    });
  } catch (error) {
    console.log("Error fetching dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data." },
      { status: 500 },
    );
  }
};
