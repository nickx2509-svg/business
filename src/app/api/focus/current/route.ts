// app/api/focus/current/route.ts

import { NextResponse } from "next/server";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Task from "../../../../model/task.model";
import Project from "../../../../model/project.model";
import { serializeFocusTask } from "../../../../lib/focus/serializeFocusTask";

void Project;

export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 401 });
    }

    const companyId = session.user.companyId;

    // NOTE: this used to only match status "IN_FOCUS", which meant the
    // widget disappeared the instant a task was paused, and the frontend
    // had no way to show a resumable "Paused" pill after a refresh/refetch.
    // A task that's been paused or has proof awaiting review should still
    // show up here.
    const task = await Task.findOne({
      companyId,
      assignedToUserId: session.user.id,
      status: { $in: ["IN_FOCUS", "PAUSED", "PROOF_SUBMITTED"] },
      isArchived: false,
    })
      .populate("projectId", "title")
      .lean();

    if (!task) {
      return NextResponse.json({ task: null });
    }

    return NextResponse.json({ task: serializeFocusTask(task) });
  } catch (error) {
    console.log("CURRENT FOCUS API ERROR:", error);
    return NextResponse.json(
      { success: false, message: "Failed to load tasks" },
      { status: 500 },
    );
  }
};
