import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import Team from "../../../../../../model/team.model";
import ProjectTeam from "../../../../../../model/projectTeam.model";

// ==========================================
// CONNECT TEAM
// POST /api/manager/project/:projectId/connect-team
// ==========================================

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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    const { teamId } = await req.json();

    if (!teamId) {
      return NextResponse.json(
        { message: "Team ID is required" },
        { status: 400 },
      );
    }

    // =====================================
    // PROJECT MUST BELONG TO THIS MANAGER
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
          message: "Project not found or you don't have permission.",
        },
        { status: 404 },
      );
    }

    // =====================================
    // TEAM MUST BELONG TO THIS MANAGER
    // =====================================

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(teamId),
      companyId,
      managerId,
      status: "ACTIVE",
    });

    if (!team) {
      return NextResponse.json(
        {
          message: "You can only connect your own active teams.",
        },
        { status: 403 },
      );
    }

    // =====================================
    // ALREADY CONNECTED
    // =====================================

    const exists = await ProjectTeam.findOne({
      projectId: project._id,
      teamId: team._id,
    });

    if (exists) {
      return NextResponse.json(
        {
          message: "Team already connected.",
        },
        { status: 400 },
      );
    }

    // =====================================
    // CONNECT
    // =====================================

    await ProjectTeam.create({
      projectId: project._id,
      teamId: team._id,
      assignedByUserId: managerId,
    });

    return NextResponse.json(
      {
        message: "Team connected successfully.",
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

// ==========================================
// REMOVE TEAM
// DELETE /api/manager/projects/:projectId/connect-team
// ==========================================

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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);
    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    const { teamId } = await req.json();

    // =====================================
    // PROJECT OWNERSHIP
    // =====================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
    });

    if (!project) {
      return NextResponse.json(
        {
          message: "Project not found or permission denied.",
        },
        { status: 404 },
      );
    }

    // =====================================
    // TEAM OWNERSHIP
    // =====================================

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(teamId),
      companyId,
      managerId,
    });

    if (!team) {
      return NextResponse.json(
        {
          message: "Team not found.",
        },
        { status: 404 },
      );
    }

    // =====================================
    // REMOVE CONNECTION
    // =====================================

    await ProjectTeam.deleteOne({
      projectId: project._id,
      teamId: team._id,
    });

    return NextResponse.json(
      {
        message: "Team disconnected successfully.",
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
