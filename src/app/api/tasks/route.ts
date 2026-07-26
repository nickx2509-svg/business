import { NextResponse } from "next/server";
import Notification from "../../../model/notification.model";
import mongoose from "mongoose";
import TeamMember from "../../../model/TeamMember";
import Team from "../../../model/team.model";
import connectDB from "../../../lib/db";
import { createTaskSchema } from "../../../lib/validator/createTaskSchema";
import Membership from "../../../model/membership.model";
import { canAssignTask } from "../../../lib/permission/canAssignTask";
import Task from "../../../model/task.model";
import TaskEvent from "../../../model/taskEvent";
import { auth } from "../../../auth";
import Project from "../../../model/project.model";
import { formatDueDate } from "../../../lib/format/formatDueDate";
import {
  formatLastActivity,
  formatMinutes,
  formatSeconds,
} from "../../../lib/format/durations";
import { getActionLabel } from "../../../lib/format/getActionLabel";

void Team;

// =======================================
// POST /api/tasks
// =======================================

export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await auth();

    // ===================================
    // AUTH
    // ===================================

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const userId = session.user.id;

    const companyId = session.user.companyId;

    const role = session.user.role;

    if (!companyId) {
      return NextResponse.json(
        {
          message: "No company context found",
        },
        {
          status: 400,
        },
      );
    }

    // ===================================
    // VALIDATE BODY
    // ===================================

    const body = await req.json();

    console.log("BODY:", body);

    const validated = createTaskSchema.safeParse(body);

    if (!validated.success) {
      console.log("VALIDATION ERRORS:");
      console.log(validated.error.flatten());

      return NextResponse.json(
        {
          message: "Validation failed",
          details: validated.error.flatten(),
        },
        { status: 400 },
      );
    }

    // ===================================
    // DATA
    // ===================================

    const {
      title,
      description,

      taskType,

      assignedToUserId,
      assignedToTeamId,

      projectId,

      deadline,
      priority,
      proofRequired,
      expectedMinutes,
    } = validated.data;

    // ===================================
    // TASK TYPE VALIDATION
    // ===================================

    if (
      taskType !== "PERSONAL" &&
      taskType !== "TEAM" &&
      taskType !== "PROJECT"
    ) {
      return NextResponse.json(
        {
          message: "Invalid task type",
        },
        {
          status: 400,
        },
      );
    }

    // ===================================
    // FINAL VALUES
    // ===================================

    let finalAssignedToUserId = assignedToUserId || null;

    let finalAssignedToTeamId = assignedToTeamId || null;

    let finalProjectId = projectId || null;

    // ===================================
    // EMPLOYEE RESTRICTION
    // ===================================

    if (role === "EMPLOYEE") {
      finalAssignedToUserId = userId;
    }

    // ===================================
    // PERSONAL TASK RULES
    // ===================================

    if (taskType === "PERSONAL") {
      finalAssignedToTeamId = null;

      finalProjectId = null;
    }

    // ===================================
    // TEAM TASK RULES
    // ===================================

    if (taskType === "TEAM") {
      finalProjectId = null;

      if (!finalAssignedToTeamId) {
        return NextResponse.json(
          {
            message: "Team is required for TEAM task",
          },
          {
            status: 400,
          },
        );
      }
    }

    // ===================================
    // PROJECT TASK RULES
    // ===================================

    if (taskType === "PROJECT") {
      if (!finalProjectId) {
        return NextResponse.json(
          {
            message: "Project is required for PROJECT task",
          },
          {
            status: 400,
          },
        );
      }
    }

    // ===================================
    // VALIDATE USER
    // ===================================

    if (finalAssignedToUserId) {
      const targetMembership = await Membership.findOne({
        companyId: new mongoose.Types.ObjectId(companyId),

        userId: new mongoose.Types.ObjectId(finalAssignedToUserId),
      });

      if (!targetMembership) {
        return NextResponse.json(
          {
            message: "Assigned user not found in company",
          },
          {
            status: 404,
          },
        );
      }

      const targetRole = targetMembership.role;

      if (!canAssignTask(role, targetRole)) {
        return NextResponse.json(
          {
            message: `${role} cannot assign task to ${targetRole}`,
          },
          {
            status: 403,
          },
        );
      }
    }

    // ===================================
    // VALIDATE TEAM
    // ===================================

    if (finalAssignedToTeamId) {
      const team = await Team.findOne({
        _id: new mongoose.Types.ObjectId(finalAssignedToTeamId),

        companyId: new mongoose.Types.ObjectId(companyId),
      });

      if (!team) {
        return NextResponse.json(
          {
            message: "Team not found",
          },
          {
            status: 404,
          },
        );
      }
    }

    // ===================================
    // VALIDATE PROJECT
    // ===================================

    if (finalProjectId) {
      const project = await Project.findOne({
        _id: new mongoose.Types.ObjectId(finalProjectId),

        companyId: new mongoose.Types.ObjectId(companyId),

        approvalStatus: "APPROVED",

        isArchived: false,
      });

      if (!project) {
        return NextResponse.json(
          {
            message: "Project not found",
          },
          {
            status: 404,
          },
        );
      }
    }

    // ===================================
    // CREATE TASK
    // ===================================

    const task = await Task.create({
      companyId: new mongoose.Types.ObjectId(companyId),

      taskType,

      projectId: finalProjectId
        ? new mongoose.Types.ObjectId(finalProjectId)
        : null,

      title,

      description: description || "",

      createdByUserId: new mongoose.Types.ObjectId(userId),

      assignedToUserId: finalAssignedToUserId
        ? new mongoose.Types.ObjectId(finalAssignedToUserId)
        : null,

      assignedToTeamId: finalAssignedToTeamId
        ? new mongoose.Types.ObjectId(finalAssignedToTeamId)
        : null,

      priority: priority || "MEDIUM",

      status: "QUEUED",

      deadline: deadline ? new Date(deadline) : null,

      proofRequired: proofRequired ?? false,

      expectedMinutes: expectedMinutes || 0,
    });

    // ===================================
    // TASK EVENT
    // ===================================

    await TaskEvent.create({
      companyId: task.companyId,

      taskId: task._id,

      userId,

      type: "TASK_CREATED",

      message: `Task created: ${task.title}`,

      meta: {
        taskType: task.taskType,

        status: task.status,

        priority: task.priority,

        projectId: task.projectId || null,

        assignedToUserId: task.assignedToUserId || null,

        assignedToTeamId: task.assignedToTeamId || null,
      },
    });

    // ===================================
    // NOTIFICATION
    // ===================================

    if (task.assignedToUserId) {
      await Notification.create({
        companyId: task.companyId,

        receiverUserId: task.assignedToUserId,

        senderUserId: new mongoose.Types.ObjectId(userId),

        taskId: task._id,

        type: "TASK_ASSIGNED",

        title: "New Task Assigned",

        message: `${task.title} assigned to you`,

        priority:
          task.priority === "URGENT"
            ? "URGENT"
            : task.priority === "HIGH"
              ? "HIGH"
              : "MEDIUM",

        isRead: false,
      });
    }

    // ===================================
    // SUCCESS
    // ===================================

    return NextResponse.json(
      {
        message: "Task created successfully",

        task,
      },
      {
        status: 201,
      },
    );
  } catch (error: any) {
    console.log("POST /api/tasks ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      },
    );
  }
}

// =======================================
// GET /api/tasks
// =======================================
export const GET = async () => {
  try {
    await connectDB();

    const session = await auth();
    const role = session.user.role;

    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "UNAUTHORISED" }, { status: 404 });
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          message: "No company context found",
        },
        {
          status: 400,
        },
      );
    }

    const tasks = await Task.find({
      companyId,
      isArchived: false,
    })
      .select(
        `
    title
    description
    priority
    status
    deadline
    expectedMinutes
    completionPercentage
    focusAccumulatedSeconds
    lastActivityAt
    createdAt
    `,
      )
      .populate("projectId", "title")
      .populate("departmentId", "name")
      .populate("assignedToTeamId", "name")
      .populate("createdByUserId", "name")
      .populate("assignedToUserId", "name")
      .sort({
        createdAt: -1,
      })
      .lean();
    const formattedTasks = tasks.map((task) => ({
      id: task._id,
      title: task.title,
      description: task.description,
      projectName: task.projectId?.title ?? "-",
      teamName: task.assignedToTeamId?.name ?? "-",
      departmentName: task.departmentId?.name ?? "-",
      assignedBy: task.createdByUserId?.name ?? "-",
      assignedTo: task.assignedToUserId?.name ?? "-",
      priority: task.priority,
      status: task.status,
      dueLabel: formatDueDate(task.deadline),
      expectedTime: formatMinutes(task.expectedMinutes),
      progress: task.completionPercentage,
      focusDuration: formatSeconds(task.focusAccumulatedSeconds),
      lastActivity: formatLastActivity(task.lastActivityAt),
      actionLabel: getActionLabel(task.status),
    }));
    return NextResponse.json({
      tasks: formattedTasks,
      role,
    });
  } catch (err: any) {
    console.error(err);

    return NextResponse.json(
      {
        error: err.message || "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};
