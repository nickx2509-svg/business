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

    //  CALCULATE SESSION TIME
    const now = new Date();
    let sessionMinutes = 0;

    if (task.startedAt) {
      sessionMinutes = Math.floor(
        (now.getTime() - new Date(task.startedAt).getTime()) / 60000,
      );
    }

    task.actualMinutes = (task.actualMinutes || 0) + sessionMinutes;
    task.startedAt = null;
    task.status = "COMMITTED";
    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_FOCUS_STOPPED",
      message: "Focus stopped manually",
      meta: { sessionMinutes },
    });
    await Notification.create({
      companyId,

      receiverUserId: task.createdByUserId,

      senderUserId: userId,

      taskId: task._id,

      type: "SYSTEM",

      title: "Focus Stopped",

      message: `${task.title} focus session ended`,

      priority: "LOW",

      isRead: false,
    });

    return NextResponse.json({ message: "Focus stopped", task });
  } catch (error) {
    console.log("STOP FOCUS ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
