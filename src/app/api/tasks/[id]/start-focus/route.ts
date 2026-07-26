import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";
import Notification from "../../../../../model/notification.model";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const { id: taskId } = await params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ message: "Invalid Task ID" }, { status: 400 });
    }

    const task = await Task.findOne({ _id: taskId, companyId });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if (task.assignedToUserId?.toString() !== userId.toString()) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // Allow starting fresh (COMMITTED) or resuming after a pause (PAUSED).
    if (!["COMMITTED", "PAUSED"].includes(task.status)) {
      return NextResponse.json(
        { message: `Cannot start focus from ${task.status}` },
        { status: 400 },
      );
    }

    // 🔥 AUTO-PAUSE any other task this user currently has IN_FOCUS
    const oldFocus = await Task.findOne({
      companyId,
      assignedToUserId: userId,
      status: "IN_FOCUS",
      _id: { $ne: task._id },
    });

    if (oldFocus) {
      const now = new Date();
      let sessionSeconds = 0;

      if (oldFocus.focusSessionStartedAt) {
        sessionSeconds = Math.max(
          0,
          Math.floor(
            (now.getTime() -
              new Date(oldFocus.focusSessionStartedAt).getTime()) /
              1000,
          ),
        );
      }

      oldFocus.focusAccumulatedSeconds =
        (oldFocus.focusAccumulatedSeconds || 0) + sessionSeconds;
      oldFocus.focusSessionStartedAt = null;
      oldFocus.actualMinutes = Math.round(
        (oldFocus.focusAccumulatedSeconds || 0) / 60,
      );
      oldFocus.status = "PAUSED";
      await oldFocus.save();

      await TaskEvent.create({
        companyId,
        taskId: oldFocus._id,
        userId,
        type: "TASK_FOCUS_STOPPED",
        message: "Auto-paused for new task",
      });
    }

    // 🔥 START / RESUME THIS TASK
    task.status = "IN_FOCUS";
    task.focusSessionStartedAt = new Date();

    // Only stamp the overall "started" marker the first time — resuming
    // shouldn't reset the deadline bar's start point.
    if (!task.startedAt) {
      task.startedAt = new Date();
    }

    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_STARTED",
      message: "Focus started",
    });

    await Notification.create({
      companyId,
      receiverUserId: task.createdByUserId,
      senderUserId: userId,
      taskId: task._id,
      type: "SYSTEM",
      title: "Task Started",
      message: `${task.title} is now in focus`,
      priority: "LOW",
      isRead: false,
    });

    return NextResponse.json({ message: "Focus started", task });
  } catch (error) {
    console.log("START FOCUS ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
