import { NextResponse } from "next/server";

import mongoose from "mongoose";

import { auth } from "../../../auth";

import connectDB from "../../../lib/db";

import Project from "../../../model/project.model";

import Notification from "../../../model/notification.model";

import Membership from "../../../model/membership.model";
import Task from "../../../model/task.model";
import ProjectTeam from "../../../model/projectTeam.model";
import ProjectMember from "../../../model/projectMember.model";
import { createProjectSchema } from "../../../lib/validator/createProjectSchema";
import departmentModel from "../../../model/department.model";
import Team from "../../../model/team.model";

// ==========================================
// GET /api/projects
// ==========================================
export const GET = async () => {
  try {
    await connectDB();
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "UNATHURSED" }, { status: 404 });
    }
    const companyId = session.user.companyId;

    const projects = await Project.find({
      companyId,
      approvalStatus: "APPROVED",
      isArchived: false,
    })
      .select(
        `
  title
  description
  status
  health
  priority
  tags
  startDate
  endDate
  createdAt
  updatedAt
  departmentId
  teamIds
  `,
      )
      .populate({
        path: "departmentId",
        select: "name",
      })
      .populate({
        path: "teamIds",
        select: "name",
      })
      .populate({
        path: "ownerId",
        select: "name",
      });

    const data = await Promise.all(
      projects.map(async (project) => {
        const members = await ProjectMember.countDocuments({
          projectId: project._id,
        });

        const totalTasks = await Task.countDocuments({
          companyId,
          projectId: project._id,
        });

        const completedTasks = await Task.countDocuments({
          companyId,
          projectId: project._id,
          status: {
            $in: ["VERIFIED", "CLOSED"],
          },
        });

        const progress =
          totalTasks === 0
            ? 0
            : Math.round((completedTasks / totalTasks) * 100);

        return {
          id: project._id,

          title: project.title,

          description: project.description,

          tags: project.tags,

          status: project.status,

          health: project.health,

          priority: project.priority,

          department: (project.departmentId as any)?.name ?? null,

          teams: (project.teamIds as any[]).map((team) => team.name),

          manager: (project.ownerId as any)?.name ?? null,

          members,

          progress,

          completedTasks,

          totalTasks,

          dueDate: project.endDate,

          createdAt: project.createdAt,

          updatedAt: project.updatedAt,
        };
      }),
    );

    return NextResponse.json(
      {
        success: true,
        projects: data,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        success: false,
        error: "Internal Server Error",
      },
      {
        status: 500,
      },
    );
  }
};
// ==========================================
// POST /api/projects
// ==========================================
export async function POST(req: Request) {
  try {
    await connectDB();

    const session = await auth();

    // AUTH
    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const role = session.user.role;

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        { message: "No company context found" },
        { status: 400 },
      );
    }

    // ONLY ADMIN + MANAGER
    if (role !== "ADMIN" && role !== "MANAGER") {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    // BODY
    const body = await req.json();

    const validated = createProjectSchema.safeParse(body);

    if (!validated.success) {
      console.log("BODY =", body);

      console.log(validated.error.format());

      return NextResponse.json(
        {
          message: "Validation failed",
          errors: validated.error.format(),
        },
        { status: 400 },
      );
    }

    const {
      title,
      description,
      priority,
      startDate,
      endDate,
      tags,
      departmentId,
      teamIds,
      memberIds,
      ownerId,
    } = validated.data;

    let projectOwnerId = userId;

    if (role === "ADMIN") {
      projectOwnerId = ownerId || userId;
    }

    if (role === "MANAGER") {
      projectOwnerId = userId;
    }
    // ==========================================
    // ROLE LOGIC
    // ==========================================

    let projectStatus: "DRAFT" | "ACTIVE" = "DRAFT";

    let approvalStatus: "PENDING" | "APPROVED" = "PENDING";

    let approvedByUserId = null;

    // ADMIN
    if (role === "ADMIN") {
      projectStatus = "ACTIVE";

      approvalStatus = "APPROVED";

      approvedByUserId = new mongoose.Types.ObjectId(userId);
    }

    if (departmentId) {
      const department = await departmentModel.findOne({
        _id: departmentId,
        companyId,
      });

      if (!department) {
        return NextResponse.json(
          { message: "Department not found." },
          { status: 404 },
        );
      }
    }

    if (teamIds?.length) {
      const count = await Team.countDocuments({
        companyId,
        _id: {
          $in: teamIds,
        },
      });

      if (count !== teamIds.length) {
        return NextResponse.json(
          { message: "Invalid team selected." },
          { status: 400 },
        );
      }
    }
    if (memberIds?.length) {
      const count = await Membership.countDocuments({
        companyId,
        userId: {
          $in: memberIds,
        },
      });

      if (count !== memberIds.length) {
        return NextResponse.json(
          {
            message: "Invalid members selected.",
          },
          {
            status: 400,
          },
        );
      }
    }

    if (role === "ADMIN") {
      const ownerMembership = await Membership.findOne({
        companyId,
        userId: projectOwnerId,
        role: {
          $in: ["ADMIN", "MANAGER"],
        },
      });

      if (!ownerMembership) {
        return NextResponse.json(
          {
            message: "Invalid project head.",
          },
          {
            status: 400,
          },
        );
      }
    }
    // MANAGER
    if (role === "MANAGER") {
      if (priority === "HIGH" || priority === "CRITICAL") {
        projectStatus = "DRAFT";

        approvalStatus = "PENDING";
      } else {
        projectStatus = "ACTIVE";

        approvalStatus = "APPROVED";
      }
    }

    // ==========================================
    // CREATE PROJECT
    // ==========================================

    const project = await Project.create({
      companyId: new mongoose.Types.ObjectId(companyId),

      ownerId: new mongoose.Types.ObjectId(projectOwnerId),

      createdByUserId: new mongoose.Types.ObjectId(userId),

      title,

      description: description || "",

      priority,

      status: projectStatus,

      approvalStatus,

      approvedByUserId,

      startDate: startDate ? new Date(startDate) : null,

      endDate: endDate ? new Date(endDate) : null,

      tags: tags || [],

      departmentId: departmentId
        ? new mongoose.Types.ObjectId(departmentId)
        : null,
    });

    if (memberIds?.length) {
      await ProjectMember.insertMany(
        memberIds.map((memberId) => ({
          projectId: project._id,
          userId: memberId,
          assignedByUserId: userId,
        })),
      );
    }

    if (teamIds?.length) {
      await ProjectTeam.insertMany(
        teamIds.map((teamId) => ({
          projectId: project._id,
          teamId,
          assignedByUserId: userId,
        })),
      );
    }
    // ==========================================
    // MANAGER -> SEND ADMIN NOTIFICATION
    // ==========================================

    if (role === "MANAGER" && approvalStatus === "PENDING") {
      const admins = await Membership.find({
        companyId: new mongoose.Types.ObjectId(companyId),

        role: "ADMIN",
      });

      // create notifications
      const notifications = admins.map((admin: any) => ({
        companyId: new mongoose.Types.ObjectId(companyId),

        receiverUserId: admin.userId,

        senderUserId: new mongoose.Types.ObjectId(userId),

        type: "PROJECT_APPROVAL_REQUEST",

        title: "Project Approval Request",

        message: `${title} requires approval`,

        priority: priority === "CRITICAL" ? "URGENT" : priority,

        isRead: false,

        actionUrl: `/dashboard/all-projects`,
      }));

      if (notifications.length > 0) {
        await Notification.insertMany(notifications);
      }
    }

    // ==========================================
    // RESPONSE
    // ==========================================

    return NextResponse.json(
      {
        message:
          role === "ADMIN"
            ? "Project created successfully"
            : "Project submitted for approval",

        project,
      },
      { status: 201 },
    );
  } catch (error: any) {
    console.log("POST /api/projects ERROR:", error);

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      { status: 500 },
    );
  }
}
