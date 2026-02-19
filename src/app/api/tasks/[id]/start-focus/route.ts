import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "unauthorised" }, { status: 400 });
    }
    const userId = session.user.id;
    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { error: "Company not acitve" },
        { status: 400 },
      );
    }

    const { id: taskId } = await params;
    if (!taskId) {
      return NextResponse.json({ error: "Task is not found" }, { status: 400 });
    }
    const task = await Task.findById(taskId);
    if (task.companyId.toString() !== companyId.toString()) {
      return NextResponse.json(
        { message: "Forbidden: Task does not belong to this company" },
        { status: 403 },
      );
    }
    // Ensure task is assigned
    if (!task.assignedToUserId) {
      return NextResponse.json(
        { message: "task is not assigned to any employee" },
        { status: 403 },
      );
    }
    if (task.assignedToUserId.toString() !== userId.toString()) {
      return NextResponse.json(
        { message: "you are not assigned to do this task" },
        { status: 403 },
      );
    }

    // 7️ Status must be COMMITTED (state machine rule)
    if (task.status !== "COMMITTED") {
      return NextResponse.json(
        { message: `Task cannot be focused from status: ${task.status}` },
        { status: 400 },
      );
    }
    // 8️ Find if employee already has a focus task
    // 8️ Find if employee already has a focus task
    const existedFocusTask = await Task.findOne({
      companyId,
      assignedToUserId: userId,
      status: "IN_FOCUS",
    });

    // 9️ If existing focus task exists, stop it automatically
    if (existedFocusTask) {
      existedFocusTask.status = "COMMITTED";
      await existedFocusTask.save();

      // create task event for old focus stop
      await TaskEvent.create({
        companyId,
        taskId: existedFocusTask._id,
        userId,
        type: "TASK_FOCUS_STOPPED",
        message: "Task Focus Stop",
        meta: {
          fromStatus: "IN_FOCUS",
          toStatus: "COMMITTED",
          reason: "AUTO_STOPPED_FOR_NEW_TASK",
        },
      });
    }

    task.status = "IN_FOCUS";
    task.startedAt = new Date();
    await task.save();

    // create Task event for new focus
    await TaskEvent.create({
      companyId,
      taskId: task._id,
      userId,
      type: "TASK_STARTED",
      message: "Task focus started",
      meta: {
        fromStatus: "COMMITTED",
        toStatus: "IN_FOCUS",
      },
    });
    return NextResponse.json(
      { message: "Task is now in focus", task },
      { status: 200 },
    );
  } catch (error) {
    console.log("POST /api/tasks/:id/start-focus ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error in start focus" },
      { status: 500 },
    );
  }
};
