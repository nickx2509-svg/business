import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Task from "../../../../model/task.model";
import {
  formatLastActivity,
  formatMinutes,
  formatSeconds,
} from "../../../../lib/format/durations";
import { formatDueDate } from "../../../../lib/format/formatDueDate";
import { getActionLabel } from "../../../../lib/format/getActionLabel";

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 404 });
    }
    const companyId = session.user.companyId;
    const userId = session.user.id;
    const role = session.user.role;
    const tasks = await Task.find({
      assignedToUserId: userId,
      companyId,
      isArchived: false,
    })
      .select(
        `
    title
    description
    priority
    status
    deadline
    expectedMinutes
    completionPercentage
    focusAccumulatedSeconds
    lastActivityAt
    createdAt
    `,
      )
      .populate("projectId", "title")
      .populate("departmentId", "name")
      .populate("assignedToTeamId", "name")
      .populate("createdByUserId", "name")
      .populate("assignedToUserId", "name")
      .sort({
        createdAt: -1,
      })
      .lean();

    const formattedTasks = tasks.map((task) => ({
      id: task._id,
      title: task.title,
      description: task.description,
      projectName: task.projectId?.title ?? "-",
      teamName: task.assignedToTeamId?.name ?? "-",
      departmentName: task.departmentId?.name ?? "-",
      assignedBy: task.createdByUserId?.name ?? "-",
      assignedTo: task.assignedToUserId?.name ?? "-",
      priority: task.priority,
      status: task.status,
      dueLabel: formatDueDate(task.deadline),
      expectedTime: formatMinutes(task.expectedMinutes),
      progress: task.completionPercentage,
      focusDuration: formatSeconds(task.focusAccumulatedSeconds),
      lastActivity: formatLastActivity(task.lastActivityAt),
      actionLabel: getActionLabel(task.status),
    }));
    return NextResponse.json({
      success: true,
      tasks: formattedTasks,
      role,
    });
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        error: err.message || "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};
