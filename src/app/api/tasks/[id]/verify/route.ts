import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";

export const POST = async (
  req: NextRequest,
  { params }: { params: { id: string } },
) => {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized request" },
        { status: 401 },
      );
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    const { id: taskId } = await params;

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ error: "Invalid task id" }, { status: 400 });
    }

    const body = await req.json();
    const { qualityRating, reviewNote } = body;

    if (qualityRating !== undefined) {
      if (
        typeof qualityRating !== "number" ||
        qualityRating < 1 ||
        qualityRating > 5
      ) {
        return NextResponse.json(
          { error: "Rating must be between 1 and 5" },
          { status: 400 },
        );
      }
    }

    const task = await Task.findOne({
      _id: taskId,
      companyId: companyId,
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    if (task.status !== "PROOF_SUBMITTED") {
      return NextResponse.json(
        { error: `Task cannot verify from status ${task.status}` },
        { status: 400 },
      );
    }

    // =============================
    // PERMISSION LOGIC
    // =============================

    // Admin verifying admin tasks
    if (role === "ADMIN" && task.createdByUserId.toString() !== userId) {
      return NextResponse.json(
        { error: "Admin cannot verify tasks created by manager" },
        { status: 403 },
      );
    }

    // Manager verifying manager tasks
    if (role === "MANAGER" && task.createdByUserId.toString() !== userId) {
      return NextResponse.json(
        { error: "Manager can only verify their own tasks" },
        { status: 403 },
      );
    }

    // Employees can never verify
    if (role === "EMPLOYEE") {
      return NextResponse.json(
        { error: "Employees cannot verify tasks" },
        { status: 403 },
      );
    }

    // =============================
    // UPDATE TASK
    // =============================

    task.status = "VERIFIED";
    task.reviewedByUserId = new mongoose.Types.ObjectId(userId);
    task.qualityRating = qualityRating ?? null;
    task.reviewNote = reviewNote ?? "";

    await task.save();

    // =============================
    // EVENT LOG
    // =============================

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId: new mongoose.Types.ObjectId(userId),
      type: "TASK_VERIFIED",
      message:
        role === "ADMIN"
          ? "Task verified by admin"
          : "Task verified by manager",
      meta: {
        qualityRating: qualityRating ?? null,
        reviewNote: reviewNote ?? "",
      },
    });

    return NextResponse.json(
      { message: "Task successfully verified", task },
      { status: 200 },
    );
  } catch (error) {
    console.log("Verify API error:", error);

    return NextResponse.json(
      { error: "Internal server error in verify API" },
      { status: 500 },
    );
  }
};
