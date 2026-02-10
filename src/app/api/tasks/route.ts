import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { auth } from "@/auth";
import mongoose from "mongoose";

import Task from "@/model/task.model";
import Membership from "@/model/membership.model";
import { createTaskSchema } from "@/lib/validator/task_schema";
import { canAssignTask } from "@/lib/permission/task.permission";
import TaskEvent from "@/model/taskEvent";

export async function POST(req: Request) {
  try {
    await connectDB();

    // 1️⃣ Validate session
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const companyId = session.user.companyId;
    const role = session.user.role;

    if (!companyId) {
      return NextResponse.json(
        { message: "No active company found in session" },
        { status: 400 },
      );
    }

    // 2️⃣ Parse + validate body
    const body = await req.json();

    const validated = createTaskSchema.safeParse(body);

    if (!validated.success) {
      return NextResponse.json(
        { message: "Validation failed", errors: validated.error.message },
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

    // 3️⃣ Decide final assignment logic
    let finalAssignedToUserId = assignedToUserId || null;

    // RULE: Employee can only assign to himself
    if (role === "EMPLOYEE") {
      finalAssignedToUserId = userId;
    }

    // If Admin/Manager is assigning to someone else, check permissions
    if (finalAssignedToUserId) {
      // Fetch target membership inside same company
      const targetMembership = await Membership.findOne({
        companyId,
        userId: finalAssignedToUserId,
      });

      if (!targetMembership) {
        return NextResponse.json(
          { message: "Target user is not part of this company" },
          { status: 404 },
        );
      }

      const targetRole = targetMembership.role;

      // Check assignment permission rules
      if (!canAssignTask(role, targetRole)) {
        return NextResponse.json(
          { message: `Forbidden: ${role} cannot assign task to ${targetRole}` },
          { status: 403 },
        );
      }
    }

    // 4️⃣ Create Task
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

    // 5️⃣ Golden Rule: create TaskEvent always
    await TaskEvent.create({
      companyId: task.companyId,
      taskId: task._id,
      userId,

      type: "TASK_CREATED",
      message: `Task created: ${task.title}`,

      meta: {
        status: "QUEUED",
        assignedToUserId: task.assignedToUserId || null,
        priority: task.priority,
      },
    });

    // 6️⃣ Return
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
