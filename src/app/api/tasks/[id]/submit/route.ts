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

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const { id: taskId } = await params;

    const body = await req.json();
    const { proof } = body; // string or file url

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

    if (task.status !== "IN_FOCUS" && task.status !== "COMMITTED") {
      return NextResponse.json(
        { message: `Cannot submit from ${task.status}` },
        { status: 400 },
      );
    }

    // 🔥 FINAL TIME CALC IF STILL IN_FOCUS
    if (task.status === "IN_FOCUS" && task.startedAt) {
      const now = new Date();
      const sessionMinutes = Math.floor(
        (now.getTime() - new Date(task.startedAt).getTime()) / 60000,
      );

      task.actualMinutes = (task.actualMinutes || 0) + sessionMinutes;

      task.startedAt = null;
    }

    // 🔥 Proof Required Logic
    if (task.proofRequired && !proof) {
      return NextResponse.json(
        { message: "Proof is required to submit this task" },
        { status: 400 },
      );
    }

    if (proof) {
      task.proofs = [...(task.proofs || []), proof];
    }

    task.status = "PROOF_SUBMITTED";
    task.endedAt = new Date();
    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_COMPLETED",
      message: "Task submitted for review",
    });

    return NextResponse.json({ message: "Task submitted", task });
  } catch (error) {
    console.log("SUBMIT ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
