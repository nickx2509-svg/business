import { auth } from "@/auth";
import connectDB from "@/lib/db";
import { NextRequest, NextResponse } from "next/server";
import Membership from "@/model/membership.model";
import Task from "@/model/task.model";

export const POST = async (req: NextRequest) => {
  try {
    const session = await auth();
    if (!session || !session.user) {
      return NextResponse.json(
        { error: "UnAuthorised Request" },
        { status: 400 },
      );
    }
    const { title, assigneeId, description } = await req.json();
    if (!title || !assigneeId) {
      return NextResponse.json(
        { error: "Title and assigneeId is required" },
        { status: 400 },
      );
    }
    const userId = session.user.id;
    const companyId = session.user.companyId;
    await connectDB();
    const membership = await Membership.findOne({
      userId,
      companyId,
      status: "ACTIVE",
    });
    if (!membership) {
      return NextResponse.json(
        { error: "Membership not found" },
        { status: 403 },
      );
    }

    if (membership.role === "EMPLOYEE" && assigneeId !== userId) {
      return NextResponse.json(
        { error: "EMPLOYEE can assign task only themself" },
        { status: 403 },
      );
    }
    const ProjectId = "working on it";

    const task = await Task.create({
      title,
      description,
      companyId,
      assigneeId,
      status: "TODO",
      createdBy: userId,
      projectId: ProjectId || null,
    });

    return NextResponse.json(task, { status: 201 });
  } catch (error) {
    console.log("Error found in /api/todo-create", error);
    return NextResponse.json(
      { error: "ERROR FOUND IN TASK_CREATE" },
      { status: 500 },
    );
  }
};
