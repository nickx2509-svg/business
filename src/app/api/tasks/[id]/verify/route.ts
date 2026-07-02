import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "../../../../../auth";
import connectDB from "../../../../../lib/db";
import Task from "../../../../../model/task.model";
import TaskEvent from "../../../../../model/taskEvent";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const role = session.user.role;
    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { message: "User does not belong to company" },
        { status: 400 },
      );
    }

    if (role === "EMPLOYEE")
      return NextResponse.json(
        { message: "Employees cannot verify" },
        { status: 403 },
      );

    const { id: taskId } = await params;

    if (!mongoose.Types.ObjectId.isValid(taskId))
      return NextResponse.json({ message: "Invalid ID" }, { status: 400 });

    const task = await Task.findOne({
      _id: taskId,
      companyId,
    });
    if (!task)
      return NextResponse.json({ message: "Task not found" }, { status: 404 });

    if (task.status !== "PROOF_SUBMITTED")
      return NextResponse.json(
        { message: `Cannot verify from ${task.status}` },
        { status: 400 },
      );

    const { reviewNote } = await req.json();

    task.status = "VERIFIED";

    if (reviewNote) {
      task.reviewNote = reviewNote;
    }

    await task.save();

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId: session.user.id,
      type: "TASK_VERIFIED",
      message: "Task verified",
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.log("VERIFY ERROR:", err);
    return NextResponse.json({ message: "Server crash" }, { status: 500 });
  }
}
