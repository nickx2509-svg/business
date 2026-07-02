import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import Notification from "../../../../../model/notification.model";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: taskId } = await params; // ✅ FIX HERE

    const companyId = session.user.companyId;
    const userId = session.user.id;

    if (!companyId) {
      return NextResponse.json(
        { error: "No active company found" },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ error: "Invalid task id" }, { status: 400 });
    }

    const task = await Task.findOne({
      _id: taskId,
      companyId: new mongoose.Types.ObjectId(companyId),
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (!task.assignedToUserId) {
      return NextResponse.json(
        { error: "Task must be assigned" },
        { status: 400 },
      );
    }

    if (task.assignedToUserId.toString() !== userId.toString()) {
      return NextResponse.json(
        { error: "You are not assigned to this task" },
        { status: 403 },
      );
    }

    if (task.status !== "QUEUED") {
      return NextResponse.json(
        { error: `Task cannot be committed from status ${task.status}` },
        { status: 400 },
      );
    }

    task.status = "COMMITTED";
    task.committedAt = new Date();
    await task.save();

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId: new mongoose.Types.ObjectId(userId),
      type: "TASK_COMMITTED",
      message: "Task committed by employee",
      meta: {
        fromStatus: "QUEUED",
        toStatus: "COMMITTED",
      },
    });
    await Notification.create({
      companyId: task.companyId,

      receiverUserId: task.createdByUserId,

      senderUserId: new mongoose.Types.ObjectId(userId),

      taskId: task._id,

      type: "SYSTEM",

      title: "Task Committed",

      message: `${task.title} has been committed`,

      priority: "LOW",

      isRead: false,
    });

    return NextResponse.json(
      { message: "Task committed successfully", task },
      { status: 200 },
    );
  } catch (error) {
    console.log("POST /api/tasks/:id/commit ERROR:", error);

    return NextResponse.json(
      { error: "Internal server error from commit api" },
      { status: 500 },
    );
  }
}
