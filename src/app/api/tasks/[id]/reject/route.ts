import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    // 1️⃣ Auth check
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    // 2️⃣ Only ADMIN / MANAGER can reject
    if (role !== "ADMIN" && role !== "MANAGER") {
      return NextResponse.json(
        { message: "Forbidden: Only admin or manager can reject tasks" },
        { status: 403 },
      );
    }

    const { id: taskId } = await params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ message: "Invalid Task ID" }, { status: 400 });
    }

    const body = await req.json();
    const { reviewNote } = body;

    // 3️⃣ Must provide reason
    if (!reviewNote || reviewNote.trim() === "") {
      return NextResponse.json(
        { message: "Review note is required when sending back" },
        { status: 400 },
      );
    }

    // 4️⃣ Find task (multi-tenant safe)
    const task = await Task.findOne({
      _id: taskId,
      companyId,
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    // 5️⃣ Must be PROOF_SUBMITTED
    if (task.status !== "PROOF_SUBMITTED") {
      return NextResponse.json(
        { message: `Cannot reject task from status ${task.status}` },
        { status: 400 },
      );
    }

    // 6️⃣ Update task
    task.status = "COMMITTED";
    task.reviewNote = reviewNote;
    task.reviewedByUserId = new mongoose.Types.ObjectId(userId);
    task.endedAt = null; // reset completion

    await task.save();

    // 7️⃣ Create TaskEvent
    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId: new mongoose.Types.ObjectId(userId),
      type: "TASK_REJECTED",
      message: "Task sent back for correction",
      meta: {
        reviewNote,
      },
    });

    return NextResponse.json(
      {
        message: "Task sent back successfully",
        task,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("REJECT TASK ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
