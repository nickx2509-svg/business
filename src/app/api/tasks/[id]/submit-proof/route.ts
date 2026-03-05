import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { uploadOnCloudinary } from "@/lib/cloudinary";

import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";

import mongoose from "mongoose";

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

    const task = await Task.findOne({
      _id: taskId,
      companyId,
    });

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    // Only assigned employee can submit proof
    if (task.assignedToUserId.toString() !== userId) {
      return NextResponse.json(
        { message: "You are not assigned to this task" },
        { status: 403 },
      );
    }

    if (task.status !== "IN_FOCUS") {
      return NextResponse.json(
        { message: "Task must be IN_FOCUS to submit proof" },
        { status: 400 },
      );
    }

    // ============================
    // READ FORM DATA
    // ============================

    const formData = await req.formData();

    const file = formData.get("file") as Blob | null;
    const note = formData.get("note") as string | null;

    if (!file) {
      return NextResponse.json(
        { message: "Proof file required" },
        { status: 400 },
      );
    }

    // ============================
    // UPLOAD FILE TO CLOUDINARY
    // ============================

    const fileUrl = await uploadOnCloudinary(file);

    if (!fileUrl) {
      return NextResponse.json({ message: "Upload failed" }, { status: 500 });
    }

    // ============================
    // SAVE PROOF IN TASK
    // ============================

    task.proofs.push({
      type: "FILE",
      url: fileUrl,
      note: note || "",
    });

    task.status = "PROOF_SUBMITTED";

    await task.save();

    // ============================
    // TASK EVENT
    // ============================

    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,
      type: "TASK_PROOF_ADDED",
      message: "Employee submitted proof",
      meta: {
        fileUrl,
      },
    });

    return NextResponse.json({
      message: "Proof submitted successfully",
      fileUrl,
    });
  } catch (error) {
    console.log("SUBMIT PROOF ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
