import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { auth } from "@/auth";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    await connectDB();

    // 1️⃣ Session check
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { message: "No company context found" },
        { status: 400 },
      );
    }

    // 2️⃣ Get taskId from URL
    const { id: taskId } = await params;

    if (!taskId) {
      return NextResponse.json(
        { message: "Task ID is required" },
        { status: 400 },
      );
    }

    // 3️⃣ Fetch task
    const task = await Task.findById(taskId);

    if (!task) {
      return NextResponse.json({ message: "Task not found" }, { status: 404 });
    }

    // 4️⃣ Multi-tenant protection
    if (task.companyId.toString() !== companyId.toString()) {
      return NextResponse.json(
        { message: "Forbidden: Task does not belong to this company" },
        { status: 403 },
      );
    }

    // 5️⃣ Must be assigned
    if (!task.assignedToUserId) {
      return NextResponse.json(
        { message: "Task is not assigned to any employee" },
        { status: 400 },
      );
    }

    // 6️⃣ Only assigned employee can stop focus
    if (task.assignedToUserId.toString() !== userId.toString()) {
      return NextResponse.json(
        { message: "Forbidden: You are not assigned to this task" },
        { status: 403 },
      );
    }

    // 7️⃣ Must be IN_FOCUS
    if (task.status !== "IN_FOCUS") {
      return NextResponse.json(
        { message: `Task is not in focus. Current status: ${task.status}` },
        { status: 400 },
      );
    }
    console.log("Current task status:", task.status);

    // 8️⃣ Stop focus (IN_FOCUS → COMMITTED)
    task.status = "COMMITTED";
    await task.save();

    // 9️⃣ Golden Rule: Create TaskEvent
    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,

      type: "TASK_FOCUS_STOPPED",
      message: "Focus stopped manually",

      meta: {
        fromStatus: "IN_FOCUS",
        toStatus: "COMMITTED",
        reason: "USER_STOPPED",
      },
    });

    // 🔟 Return updated task
    return NextResponse.json(
      { message: "Focus stopped successfully", task },
      { status: 200 },
    );
  } catch (error) {
    console.log("POST /api/tasks/:id/stop-focus ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
