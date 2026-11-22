import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";
import { auth } from "../../../../../lib/auth/session";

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
      return NextResponse.json({ message: "Invalid task id" }, { status: 400 });
    }

    const body = await req.json();

    const { title, description } = body;

    const task = await Task.findOne({
      _id: taskId,
      companyId,
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    const LOCKED_STATUSES = ["PROOF_SUBMITTED", "VERIFIED", "CLOSED"];

    if (LOCKED_STATUSES.includes(task.status)) {
      return NextResponse.json(
        {
          message: "Task cannot be edited in current state",
        },
        {
          status: 400,
        },
      );
    }

    task.title = title ?? task.title;
    task.description = description ?? task.description;

    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_UPDATED",
      message: "Task updated",
    });

    return NextResponse.json({
      success: true,
      task,
    });
  } catch (error) {
    console.log("EDIT TASK ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}
