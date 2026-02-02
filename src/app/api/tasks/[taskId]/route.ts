import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import Membership from "@/model/membership.model";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { taskId: string } },
) {
  try {
    // 1️⃣ Auth
    const session = await auth();
    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;

    // 2️⃣ Body
    const updates = await req.json();

    // 3️⃣ DB
    await connectDB();

    // 4️⃣ Task
    const task = await Task.findOne({
      _id: params.taskId,
      companyId,
    });

    if (!task) {
      return NextResponse.json({ error: "Task not found" }, { status: 404 });
    }

    // 5️⃣ Membership
    const membership = await Membership.findOne({
      userId,
      companyId,
      status: "ACTIVE",
    });

    if (!membership) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // 6️⃣ EMPLOYEE RULES
    if (membership.role === "EMPLOYEE") {
      // can update only own task
      if (task.assigneeId.toString() !== userId) {
        return NextResponse.json(
          { error: "You can update only your own tasks" },
          { status: 403 },
        );
      }

      // cannot change assignee
      if (updates.assigneeId && updates.assigneeId !== userId) {
        return NextResponse.json(
          { error: "Employees cannot reassign tasks" },
          { status: 403 },
        );
      }
    }

    // 7️⃣ Project validation
    const projectId = "COMING SOON...";

    // 8️⃣ Apply updates (safe fields)
    if (updates.title !== undefined) task.title = updates.title;
    if (updates.description !== undefined)
      task.description = updates.description;
    if (updates.status !== undefined) task.status = updates.status;
    if (updates.projectId !== undefined) task.projectId = updates.projectId;
    if (updates.assigneeId !== undefined && membership.role !== "EMPLOYEE") {
      task.assigneeId = updates.assigneeId;
    }

    await task.save();

    // 9️⃣ Response
    return NextResponse.json(task);
  } catch (error) {
    console.error("Update task error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
