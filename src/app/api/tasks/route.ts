import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { auth } from "@/auth";
import mongoose from "mongoose";

import Task from "@/model/task.model";
import Membership from "@/model/membership.model";
import { createTaskSchema } from "@/lib/validator/task_schema";

import TaskEvent from "@/model/taskEvent";

import { canAssignTask } from "@/lib/permission/task_permission";

// =======================================
// ✅ POST /api/tasks  (CREATE TASK)
// =======================================
export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await auth();
    console.log("TASK API HIT");

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (!companyId) {
      return NextResponse.json(
        { message: "No company context found" },
        { status: 400 },
      );
    }

    const body = await req.json();

    const validated = createTaskSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: validated.error.errors },
        { status: 400 },
      );
    }

    const {
      title,
      description,
      assignedToUserId,
      deadline,
      priority,
      proofRequired,
      projectId,
      expectedMinutes,
    } = validated.data;

    // ==============================
    // ✅ ASSIGNMENT RULES
    // ==============================
    let finalAssignedToUserId = assignedToUserId || null;

    // EMPLOYEE can only self assign
    if (role === "EMPLOYEE") {
      finalAssignedToUserId = userId;
    }

    console.log("QUERY companyId:", companyId);
    console.log("QUERY userId:", finalAssignedToUserId);

    const checkAll = await Membership.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    });

    console.log("ALL MEMBERS COUNT:", checkAll.length);
    console.log("FIRST MEMBER USERID:", checkAll[0]?.userId);

    // If assigning to someone, validate membership + permission
    if (finalAssignedToUserId) {
      const targetMembership = await Membership.findOne({
        companyId: new mongoose.Types.ObjectId(companyId),
        userId: new mongoose.Types.ObjectId(finalAssignedToUserId),
      });
      console.log("SESSION companyId:", companyId);
      console.log("TARGET userId:", finalAssignedToUserId);

      if (!targetMembership) {
        return NextResponse.json(
          { message: "Target user is not part of this company" },
          { status: 404 },
        );
      }

      const targetRole = targetMembership.role;

      if (!canAssignTask(role, targetRole)) {
        return NextResponse.json(
          { message: `Forbidden: ${role} cannot assign task to ${targetRole}` },
          { status: 403 },
        );
      }
    }

    // ==============================
    // ✅ CREATE TASK
    // ==============================
    const task = await Task.create({
      companyId: new mongoose.Types.ObjectId(companyId),
      projectId: projectId ? new mongoose.Types.ObjectId(projectId) : null,

      title,
      description: description || "",

      createdByUserId: userId,

      assignedToUserId: finalAssignedToUserId
        ? new mongoose.Types.ObjectId(finalAssignedToUserId)
        : null,

      priority: priority || "MEDIUM",
      status: "QUEUED",

      deadline: deadline ? new Date(deadline) : null,

      proofRequired: proofRequired ?? false,

      expectedMinutes: expectedMinutes || 0,
    });

    // ==============================
    // ✅ TASK EVENT (Golden Rule)
    // ==============================
    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,

      type: "TASK_CREATED",
      message: `Task created: ${task.title}`,

      meta: {
        status: task.status,
        priority: task.priority,
        assignedToUserId: task.assignedToUserId || null,
      },
    });

    return NextResponse.json(
      { message: "Task created successfully", task },
      { status: 201 },
    );
  } catch (error: any) {
    console.log("POST /api/tasks ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}

// =======================================
// ✅ GET /api/tasks?view=all OR view=today
// =======================================
export async function GET(req: Request) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (!companyId) {
      return NextResponse.json(
        { message: "No company context found" },
        { status: 400 },
      );
    }

    const { searchParams } = new URL(req.url);
    const view = searchParams.get("view") || "all";

    // ==============================
    // ✅ ADMIN/MANAGER VIEW ALL TASKS
    // ==============================
    if (view === "all") {
      if (role !== "ADMIN" && role !== "MANAGER") {
        return NextResponse.json(
          { message: "Forbidden: Only Admin/Manager can view all tasks" },
          { status: 403 },
        );
      }

      const tasks = await Task.find({
        companyId: new mongoose.Types.ObjectId(companyId),
        isArchived: false,
      })
        .sort({ createdAt: -1 })
        .limit(200);

      return NextResponse.json(
        { message: "Tasks fetched successfully", tasks },
        { status: 200 },
      );
    }

    // ==============================
    // ✅ EMPLOYEE VIEW TODAY TASKS
    // ==============================
    if (view === "today") {
      const tasks = await Task.find({
        companyId: new mongoose.Types.ObjectId(companyId),
        assignedToUserId: new mongoose.Types.ObjectId(userId),
        isArchived: false,
        status: { $ne: "CLOSED" },
      })
        .sort({ deadline: 1, createdAt: -1 })
        .limit(200);

      return NextResponse.json(
        { message: "My Day tasks fetched successfully", tasks },
        { status: 200 },
      );
    }

    return NextResponse.json(
      { message: "Invalid view parameter" },
      { status: 400 },
    );
  } catch (error: any) {
    console.log("GET /api/tasks ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
