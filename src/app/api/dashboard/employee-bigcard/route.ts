import { NextResponse } from "next/server";
import connectDB from "../../../../lib/db";
import { auth } from "../../../../auth";

import Task from "../../../../model/task.model";
import User from "../../../../model/user.model";
import TeamMember from "../../../../model/TeamMember";

export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();

    if (!session || session.user.role !== "EMPLOYEE") {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;

    const now = new Date();

    const member = await TeamMember.findOne({
      companyId,
      userId,
    }).select("teamId");

    const teamId = member?.teamId;

    // =====================================
    // OVERDUE
    // =====================================

    const overdueTask = await Task.findOne({
      $or: [{ assignedToUserId: userId }, { assignedToTeamId: teamId }],

      deadline: {
        $lt: now,
      },

      status: {
        $nin: ["VERIFIED", "REJECTED", "CLOSED"],
      },

      isArchived: false,
    }).sort({
      deadline: 1,
    });

    let formattedOverdueTask = null;

    if (overdueTask) {
      const assignedBy = await User.findById(
        overdueTask.createdByUserId,
      ).select("name");

      formattedOverdueTask = {
        id: overdueTask._id,
        title: overdueTask.title,
        assignedBy: assignedBy?.name || "Unknown",
        deadline: overdueTask.deadline,
        priority: overdueTask.priority,
        status: overdueTask.status,
        actualMinutes: overdueTask.actualMinutes ?? 0,
        expectedMinutes: overdueTask.expectedMinutes ?? 0,
        overdueState:
          (overdueTask.actualMinutes ?? 0) === 0
            ? "OVERDUE_NOT_STARTED"
            : "OVERDUE_IN_PROGRESS",
      };
    }

    // =====================================
    // FOCUS
    // =====================================

    const focusTask = await Task.findOne({
      $or: [{ assignedToUserId: userId }, { assignedToTeamId: teamId }],

      status: "IN_FOCUS",

      isArchived: false,
    });

    let formattedFocusTask = null;

    if (focusTask) {
      const assignedBy = await User.findById(focusTask.createdByUserId).select(
        "name",
      );

      formattedFocusTask = {
        id: focusTask._id,
        title: focusTask.title,
        assignedBy: assignedBy?.name || "Unknown",
        deadline: focusTask.deadline,
        priority: focusTask.priority,
        status: focusTask.status,
        actualMinutes: focusTask.actualMinutes ?? 0,
        expectedMinutes: focusTask.expectedMinutes ?? 0,
      };
    }

    // =====================================
    // PENDING
    // =====================================

    const pendingTasks = await Task.find({
      $or: [{ assignedToUserId: userId }, { assignedToTeamId: teamId }],

      status: {
        $in: ["QUEUED", "COMMITTED"],
      },

      isArchived: false,
    })
      .sort({
        deadline: 1,
      })
      .limit(3);

    const formattedPendingTasks = [];

    for (const task of pendingTasks) {
      const assignedBy = await User.findById(task.createdByUserId).select(
        "name",
      );

      formattedPendingTasks.push({
        id: task._id,
        title: task.title,
        assignedBy: assignedBy?.name || "Unknown",
        deadline: task.deadline,
        priority: task.priority,
        status: task.status,
      });
    }

    return NextResponse.json({
      focusTask: formattedFocusTask,
      overdueTask: formattedOverdueTask,
      pendingTasks: formattedPendingTasks,
    });
  } catch (error) {
    console.error("EMPLOYEE DASHBOARD API ERROR", error);

    return NextResponse.json(
      {
        error: "EMPLOYEE CARD API ERROR",
      },
      {
        status: 500,
      },
    );
  }
};
