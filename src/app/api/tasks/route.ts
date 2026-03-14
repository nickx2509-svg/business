import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { auth } from "@/auth";
import mongoose from "mongoose";

import Task from "@/model/task.model";
import Membership from "@/model/membership.model";
import { createTaskSchema } from "@/lib/validator/task_schema";
import TaskEvent from "@/model/taskEvent";
import { canAssignTask } from "@/lib/permission/task_permission";
import TeamMember from "@/model/TeamMember";
import Team from "@/model/team.model";
void Team; // ← forces schema registration

// =======================================
// POST /api/tasks
// =======================================
export async function POST(req: Request) {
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

    let finalAssignedToUserId = assignedToUserId || null;

    if (role === "EMPLOYEE") {
      finalAssignedToUserId = userId;
    }

    if (finalAssignedToUserId) {
      const objectCompanyId = new mongoose.Types.ObjectId(companyId);
      const objectUserId = new mongoose.Types.ObjectId(finalAssignedToUserId);

      const targetMembership = await Membership.findOne({
        companyId: objectCompanyId,
        userId: objectUserId,
      });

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

      if (role === "MANAGER") {
        const teamMember = await TeamMember.findOne({
          companyId: objectCompanyId,
          userId: objectUserId,
        }).populate("teamId");

        if (
          !teamMember ||
          !teamMember.teamId ||
          teamMember.teamId.managerId.toString() !== userId
        ) {
          return NextResponse.json(
            { message: "You can assign only to your team members" },
            { status: 403 },
          );
        }
      }
    }

    const task = await Task.create({
      companyId: new mongoose.Types.ObjectId(companyId),
      projectId: projectId ? new mongoose.Types.ObjectId(projectId) : null,
      title,
      description: description || "",
      createdByUserId: new mongoose.Types.ObjectId(userId),
      assignedToUserId: finalAssignedToUserId
        ? new mongoose.Types.ObjectId(finalAssignedToUserId)
        : null,
      priority: priority || "MEDIUM",
      status: "QUEUED",
      deadline: deadline ? new Date(deadline) : null,
      proofRequired: proofRequired ?? false,
      expectedMinutes: expectedMinutes || 0,
    });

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
// GET /api/tasks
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

    const { searchParams } = new URL(req.url);
    const view = searchParams.get("view") || "all";

    if (view === "all") {
      if (role === "ADMIN") {
        const tasks = await Task.find({
          companyId: new mongoose.Types.ObjectId(companyId),
          isArchived: false,
        }).sort({ createdAt: -1 });

        return NextResponse.json({ tasks }, { status: 200 });
      }

      if (role === "MANAGER") {
        const teamMembers = await TeamMember.find({
          companyId: new mongoose.Types.ObjectId(companyId),
        }).populate("teamId");

        const teamUserIds = teamMembers
          .filter((m) => m.teamId && m.teamId.managerId.toString() === userId)
          .map((m) => m.userId);

        const tasks = await Task.find({
          companyId: new mongoose.Types.ObjectId(companyId),
          assignedToUserId: { $in: teamUserIds },
          isArchived: false,
        }).sort({ createdAt: -1 });

        return NextResponse.json({ tasks }, { status: 200 });
      }

      if (role === "EMPLOYEE") {
        const tasks = await Task.find({
          companyId: new mongoose.Types.ObjectId(companyId),
          assignedToUserId: new mongoose.Types.ObjectId(userId),
          isArchived: false,
        }).sort({ createdAt: -1 });

        return NextResponse.json({ tasks }, { status: 200 });
      }

      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (view === "today") {
      const tasks = await Task.find({
        companyId: new mongoose.Types.ObjectId(companyId),
        assignedToUserId: new mongoose.Types.ObjectId(userId),
        isArchived: false,
        status: { $ne: "CLOSED" },
      }).sort({ deadline: 1 });

      return NextResponse.json({ tasks }, { status: 200 });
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
