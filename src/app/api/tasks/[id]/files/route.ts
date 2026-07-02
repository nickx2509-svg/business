import { NextResponse } from "next/server";

import connectDB from "../../../../../lib/db";

import TaskFile from "../../../../../model/taskFile.model";
import mongoose from "mongoose";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  await connectDB();

  const { id } = await params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, message: "Invalid task id" },
      { status: 400 },
    );
  }
  const files = await TaskFile.find({
    taskId: new mongoose.Types.ObjectId(id),
  })
    .populate("uploadedByUserId", "name image")
    .sort({
      createdAt: -1,
    });

  return NextResponse.json({
    success: true,
    files,
  });
}
