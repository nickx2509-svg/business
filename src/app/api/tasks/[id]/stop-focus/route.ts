import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";
import Notification from "../../../../../model/notification.model";

export async function POST(
  req: Request,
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

    if (task.status !== "IN_FOCUS") {
      return NextResponse.json(
        { message: `Task is not in focus. Current status: ${task.status}` },
        { status: 400 },
      );
    }

    // Freeze elapsed time: add however long THIS session ran to the
    // running total, then clear the session start so the frontend timer
    // stops ticking. focusAccumulatedSeconds is what survives the pause.
    const now = new Date();
    let sessionSeconds = 0;

    if (task.focusSessionStartedAt) {
      sessionSeconds = Math.max(
        0,
        Math.floor(
          (now.getTime() - new Date(task.focusSessionStartedAt).getTime()) /
            1000,
        ),
      );
    }

    task.focusAccumulatedSeconds =
      (task.focusAccumulatedSeconds || 0) + sessionSeconds;
    task.focusSessionStartedAt = null;
    task.status = "PAUSED";
    task.actualMinutes = Math.round((task.focusAccumulatedSeconds || 0) / 60);
    task.lastActivityAt = now;

    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_FOCUS_STOPPED",
      message: "Focus paused",
      meta: { sessionSeconds },
    });

    await Notification.create({
      companyId,
      receiverUserId: task.createdByUserId,
      senderUserId: userId,
      taskId: task._id,
      type: "SYSTEM",
      title: "Focus Paused",
      message: `${task.title} focus session paused`,
      priority: "LOW",
      isRead: false,
    });

    return NextResponse.json({ message: "Focus paused", task });
  } catch (error) {
    console.log("STOP FOCUS ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
