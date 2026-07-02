import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import mongoose from "mongoose";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // =========================================
    // VALIDATE PROJECT
    // =========================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),

      companyId,

      ownerId: managerId,

      approvalStatus: "APPROVED",

      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    // =========================================
    // RESPONSE
    // =========================================

    return NextResponse.json(
      {
        project: {
          title: project.title,

          description: project.description,

          startDate: project.startDate,

          endDate: project.endDate,

          status: project.status,

          priority: project.priority,

          department: project.department,

          budget: project.budget,

          tags: project.tags,
        },
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    const body = await req.json();

    const {
      title,
      description,
      startDate,
      endDate,
      priority,
      department,
      budget,
      tags,
    } = body;

    // =====================================
    // FIND PROJECT
    // =====================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),

      companyId,

      ownerId: managerId,

      approvalStatus: "APPROVED",

      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found.",
        },
        {
          status: 404,
        },
      );
    }

    // =====================================
    // VALIDATION
    // =====================================

    if (!title?.trim()) {
      return NextResponse.json(
        {
          message: "Title is required.",
        },
        {
          status: 400,
        },
      );
    }

    // =====================================
    // UPDATE
    // =====================================

    project.title = title.trim();

    project.description = description ?? "";

    project.startDate = startDate || null;

    project.endDate = endDate || null;

    project.priority = priority;

    project.department = department ?? "";

    project.budget = Number(budget || 0);

    project.tags = Array.isArray(tags) ? tags : [];

    await project.save();

    // =====================================
    // RESPONSE
    // =====================================

    return NextResponse.json(
      {
        message: "Project updated successfully.",

        project,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

    return NextResponse.json(
      {
        message: "Internal server error.",
      },
      {
        status: 500,
      },
    );
  }
}
