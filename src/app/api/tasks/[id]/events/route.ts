import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import TaskEvent from "../../../../../model/taskEvent";

export const GET = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id: TaskId } = await params;
    const companyId = session.user.companyId;

    if (!mongoose.Types.ObjectId.isValid(TaskId)) {
      return NextResponse.json({ error: "Invalid Task ID" }, { status: 400 });
    }

    const events = await TaskEvent.find({
      taskId: new mongoose.Types.ObjectId(TaskId),
      companyId: new mongoose.Types.ObjectId(companyId),
    })
      .populate({
        path: "userId",
        select: "name email",
      })
      .populate({
        path: "taskId",
        select: "title",
      })
      .sort({ createdAt: 1 })
      .limit(200)
      .lean();

    return NextResponse.json({ events }, { status: 200 });
  } catch (error) {
    console.log("API TASK EVENT GOTTEN ERROR", error);

    return NextResponse.json(
      { error: "INTERNAL SERVER ERROR FROM TASK EVENT API" },
      { status: 500 },
    );
  }
};
