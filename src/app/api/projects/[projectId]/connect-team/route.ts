import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import Team from "../../../../../model/team.model";

import Project from "../../../../../model/project.model";

import ProjectTeam from "../../../../../model/projectTeam.model";

export async function POST(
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

    const companyId = session.user.companyId;

    const userId = session.user.id;

    const { projectId } = await params;

    const body = await req.json();

    const { teamId } = body;

    if (!teamId) {
      return NextResponse.json(
        {
          message: "Team ID required",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================
    // VALIDATE PROJECT
    // ==========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),

      companyId: new mongoose.Types.ObjectId(companyId),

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

    // ==========================
    // VALIDATE TEAM
    // ==========================

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(teamId),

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

    // ==========================
    // ALREADY CONNECTED
    // ==========================

    const existing = await ProjectTeam.findOne({
      projectId: new mongoose.Types.ObjectId(projectId),

      teamId: new mongoose.Types.ObjectId(teamId),
    });

    if (existing) {
      return NextResponse.json(
        {
          message: "Team already connected",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================
    // CREATE
    // ==========================

    await ProjectTeam.create({
      projectId,

      teamId,

      assignedByUserId: userId,
    });

    return NextResponse.json(
      {
        message: "Team connected successfully",
      },
      {
        status: 201,
      },
    );
  } catch (error) {
    console.log(error);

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

export async function DELETE(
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

    const { projectId } = await params;

    const body = await req.json();

    const { teamId } = body;

    await ProjectTeam.deleteOne({
      projectId: new mongoose.Types.ObjectId(projectId),

      teamId: new mongoose.Types.ObjectId(teamId),
    });

    return NextResponse.json(
      {
        message: "Team removed successfully",
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.log(error);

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
