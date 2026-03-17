import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";

export async function POST(
  req: NextRequest,
  { params }: { params: { id: string } },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });

    const role = session.user.role;

    if (role === "EMPLOYEE")
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });

    const { reviewNote } = await req.json();

    if (!reviewNote)
      return NextResponse.json({ message: "Note required" }, { status: 400 });

    const task = await Task.findById(params.id);

    if (!task)
      return NextResponse.json({ message: "Task not found" }, { status: 404 });

    if (task.status !== "PROOF_SUBMITTED")
      return NextResponse.json({ message: "Wrong status" }, { status: 400 });

    task.status = "COMMITTED";
    task.reviewNote = reviewNote;

    await task.save();

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId: session.user.id,
      type: "TASK_REJECTED",
      message: reviewNote,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    console.log("REJECT ERROR:", err);
    return NextResponse.json({ message: "Server crash" }, { status: 500 });
  }
}
