import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
export const POST = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user.id) {
      return NextResponse.json(
        { error: "unauthorised request" },
        { status: 400 },
      );
    }
    const userId = session.user._id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (role !== "ADMIN") {
      return NextResponse.json(
        { error: "only admin can verify" },
        { status: 400 },
      );
    }
    const { id: taskId } = await params;
    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ error: "Invalid task" }, { status: 400 });
    }
    const body = await req.json();
    const { qualityRating, reviewNote } = body;
    // validate rating (optional but if provide at least 1-5)
    if (qualityRating !== undefined) {
      if (
        typeof qualityRating !== "number" ||
        qualityRating < 1 ||
        qualityRating > 5
      ) {
        return NextResponse.json(
          { message: "Rating must be between 1 and 5" },
          { status: 400 },
        );
      }
    }
    console.log("Task ID:", taskId);
    console.log("Company ID:", companyId);
    const task = await Task.findOne({
      _id: taskId,
      companyId,
    });
    if (!task) {
      return NextResponse.json({ error: "Task is not found" }, { status: 400 });
    }
    if (task.status !== "PROOF_SUBMITTED") {
      return NextResponse.json(
        { error: `task cannot verify from this status: ${task.status}` },
        { status: 400 },
      );
    }
    // update task
    task.status = "VERIFIED";
    task.reviewedByUserId = new mongoose.Types.ObjectId(userId);
    task.qualityRating = qualityRating ?? null;
    task.reviewNote = reviewNote ?? "";

    await task.save();

    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId: new mongoose.Types.ObjectId(userId),
      type: "TASK_VERIFIED",
      message: "Task verified by admin",
      meta: {
        qualityRating: qualityRating ?? null,
        reviewNote: reviewNote ?? "",
      },
    });
    return NextResponse.json(
      { message: "Task successfully verified", task },
      { status: 201 },
    );
  } catch (error) {
    console.log("verified task api has error", error);
    return NextResponse.json(
      { error: "internal server error in verify api" },
      { status: 500 },
    );
  }
};
