// app/api/activity/route.ts
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import mongoose from "mongoose";
import TaskEvent from "@/model/taskEvent";
import Task from "@/model/task.model";
void Task;

export async function GET() {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const role = session.user.role;

    let query: Record<string, any> = { companyId };

    // Employee — only their own events
    if (role === "EMPLOYEE") {
      query.userId = new mongoose.Types.ObjectId(userId);
    }

    // Manager — their own events only for now
    if (role === "MANAGER") {
      query.userId = new mongoose.Types.ObjectId(userId);
    }

    // Admin — all company events
    // no extra filter needed

    const events = await TaskEvent.find(query)
      .populate("userId", "name email")
      .populate("taskId", "title")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return NextResponse.json({ events }, { status: 200 });
  } catch (error) {
    console.log("GET /api/activity ERROR:", error);
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
