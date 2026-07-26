import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Task from "../../../../../model/task.model";
import { uploadOnCloudinary } from "../../../../../lib/cloudinary";
import TaskEvent from "../../../../../model/taskEvent";
import Notification from "../../../../../model/notification.model";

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

    if (!mongoose.Types.ObjectId.isValid(taskId)) {
      return NextResponse.json({ message: "Invalid task id" }, { status: 400 });
    }

    const task = await Task.findOne({ _id: taskId, companyId });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    if (task.assignedToUserId?.toString() !== userId.toString()) {
      return NextResponse.json(
        { message: "You are not assigned to this task" },
        { status: 403 },
      );
    }

    // Proof can be submitted while actively focused OR while paused.
    if (!["IN_FOCUS", "PAUSED"].includes(task.status)) {
      return NextResponse.json(
        { message: "Task must be in focus or paused to submit proof" },
        { status: 400 },
      );
    }

    const formData = await req.formData();

    const file = formData.get("file") as Blob | null;
    const summary = formData.get("summary") as string | null;
    const githubLink = formData.get("githubLink") as string | null;
    const previewLink = formData.get("previewLink") as string | null;

    if (!file && !summary && !githubLink && !previewLink) {
      return NextResponse.json(
        { message: "At least one proof is required" },
        { status: 400 },
      );
    }

    // ⭐ finalize focus time (same accumulated-seconds pattern as pause)
    const now = new Date();
    let sessionSeconds = 0;

    if (task.status === "IN_FOCUS" && task.focusSessionStartedAt) {
      sessionSeconds = Math.max(
        0,
        Math.floor(
          (now.getTime() - new Date(task.focusSessionStartedAt).getTime()) /
            1000,
        ),
      );
    }

    task.focusAccumulatedSeconds =
      (task.focusAccumulatedSeconds || 0) + sessionSeconds;
    task.focusSessionStartedAt = null;
    task.actualMinutes = Math.round((task.focusAccumulatedSeconds || 0) / 60);
    task.endedAt = now;

    let fileUrl = "";
    if (file) {
      fileUrl = await uploadOnCloudinary(file);
    }

    task.proofs.push({
      type: file ? "FILE" : "TEXT",
      summary: summary || "",
      githubLink: githubLink || "",
      previewLink: previewLink || "",
      url: fileUrl,
      createdAt: new Date(),
    });

    task.status = "PROOF_SUBMITTED";

    await task.save();

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,
      type: "TASK_PROOF_ADDED",
      message: "Employee submitted proof",
      meta: { fileUrl },
    });

    await Notification.create({
      companyId: task.companyId,
      receiverUserId: task.createdByUserId,
      senderUserId: userId,
      taskId: task._id,
      type: "TASK_PROOF_SUBMITTED",
      title: "Proof Submitted",
      message: `${task.title} proof submitted for review`,
      priority: "MEDIUM",
      isRead: false,
    });

    return NextResponse.json({
      message: "Proof submitted successfully",
      task,
    });
  } catch (error) {
    console.log("SUBMIT PROOF ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
