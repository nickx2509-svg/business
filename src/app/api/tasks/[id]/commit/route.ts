import { auth } from "@/auth";
import connectDB from "@/lib/db";
import Task from "@/model/task.model";
import TaskEvent from "@/model/taskEvent";
import { NextRequest, NextResponse } from "next/server";

export const POST = async (
  req: NextRequest,
  { params }: { params: { id: string } },
) => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "unAuthroised" }, { status: 400 });
    }
    const companyId = session.user.companyId;
    const userId = session.user.id;
    if (!companyId) {
      return NextResponse.json(
        { error: "no active company found" },
        { status: 400 },
      );
    }
    // Task Id from URI
    const taskId = params.id;
    if (!taskId) {
      return NextResponse.json({ error: "Task Is required" }, { status: 400 });
    }
    const task = await Task.findById(taskId);
    if (!task) {
      return NextResponse.json({ error: "no task is sended" }, { status: 400 });
    }
    // mulitlpy compnay task protection
    if (task.companyId.toString() !== companyId.toString()) {
      return NextResponse.json(
        { error: "Task is not belong from this company" },
        { status: 400 },
      );
    }
    // Task must be assigned
    if (!task.assignedToUserId) {
      return NextResponse.json(
        { error: "Task must be assign" },
        { status: 400 },
      );
    }
    // only assigned employee can commit task
    if (task.assignedToUserId.toString() !== userId.toString()) {
      return NextResponse.json(
        { error: "you are not assigned to do this task" },
        { status: 400 },
      );
    }
    if (task.status !== "QUEUED") {
      return NextResponse.json(
        {
          error: `Task cannnot be commited from status ${task.status}`,
        },
        { status: 400 },
      );
    }
    // update task status
    task.status = "COMMITTED";
    task.committedAt = new Date();
    await task.save();

    // golden rule for ai always create taskEvent
    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,

      type: "TASK_COMMITTED",
      message: `Task commited by employee`,

      meta: {
        fromStatus: "QUEUED",
        toStatus: "COMMITTED",
      },
    });
    // return update task
    return NextResponse.json(
      { message: "Task Committed SuccessFully", task },
      { status: 200 },
    );
  } catch (error) {
    console.log("POST/api/tasks/:id/commit api error: ", error);
    return NextResponse.json(
      { error: "Internal server error from commit api" },
      { status: 500 },
    );
  }
};
