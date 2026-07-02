import { NextResponse } from "next/server";

import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";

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

    const task = await Task.findOne({ _id: taskId, companyId });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if (task.assignedToUserId.toString() !== userId) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (task.status !== "IN_FOCUS") {
      return NextResponse.json(
        { message: "Task must be in focus to mark done" },
        { status: 400 },
      );
    }

    if (task.startedAt) {
      const now = new Date();
      const minutes = Math.floor(
        (now.getTime() - new Date(task.startedAt).getTime()) / 60000,
      );

      task.actualMinutes = (task.actualMinutes || 0) + minutes;
      task.startedAt = null;
      task.endedAt = now;
    }

    task.status = "CLOSED";

    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_CLOSED",
      message: "Task marked done",
    });

    return NextResponse.json({ message: "Task closed", task });
  } catch (err) {
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
