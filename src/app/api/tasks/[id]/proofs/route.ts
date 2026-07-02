import { NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import Task from "../../../../../model/task.model";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connectDB();

  const { id } = await params;

  const task = await Task.findById(id)
    .populate("assignedToUserId", "name email")
    .populate("createdByUserId", "name email");

  if (!task) {
    return NextResponse.json({ message: "Task not found" }, { status: 404 });
  }

  return NextResponse.json({
    task: {
      _id: task._id,

      title: task.title,

      description: task.description,

      status: task.status,

      priority: task.priority,

      deadline: task.deadline,

      completionPercentage: task.completionPercentage,

      expectedMinutes: task.expectedMinutes,

      actualMinutes: task.actualMinutes,

      assignedTo: task.assignedToUserId,

      createdBy: task.createdByUserId,

      createdAt: task.createdAt,

      proofs: task.proofs,

      reviewNote: task.reviewNote,
    },
  });
}
