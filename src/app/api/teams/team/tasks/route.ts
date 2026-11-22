import { NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";

import Task from "../../../../../model/task.model";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const teamId = new mongoose.Types.ObjectId(id);

    const tasks = await Task.find({
      companyId: session.user.companyId,

      assignedToTeamId: teamId,

      isArchived: false,
    })
      .populate("assignedToUserId", "name")
      .sort({ createdAt: -1 });

    const active = tasks.filter((t) =>
      ["QUEUED", "COMMITTED", "IN_FOCUS"].includes(t.status),
    ).length;

    const verified = tasks.filter((t) =>
      ["VERIFIED", "CLOSED"].includes(t.status),
    ).length;

    const blocked = tasks.filter((t) => t.status === "BLOCKED").length;

    const inFocus = tasks.filter((t) => t.status === "IN_FOCUS").length;

    const formattedTasks = tasks.map((task: any) => {
      let progress = 10;

      if (task.status === "COMMITTED") progress = 30;

      if (task.status === "IN_FOCUS") progress = 70;

      if (task.status === "PROOF_SUBMITTED") progress = 90;

      if (task.status === "VERIFIED" || task.status === "CLOSED") {
        progress = 100;
      }

      return {
        _id: task._id,

        title: task.title,

        status: task.status,

        priority: task.priority,

        progress,

        assignedTo: task.assignedToUserId?.name || "Unassigned",

        due: task.deadline,
      };
    });

    return NextResponse.json({
      stats: {
        active,
        verified,
        blocked,
        inFocus,
      },

      tasks: formattedTasks,
    });
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
