import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import User from "../../../../../../model/user.model";
import ProjectMember from "../../../../../../model/projectMember.model";
import ProjectTeam from "../../../../../../model/projectTeam.model";
import TeamMember from "../../../../../../model/TeamMember";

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

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const { projectId } = await params;

    const { memberId } = await req.json();
    if (memberId === session.user.id) {
      return NextResponse.json(
        {
          message: "Project owner cannot be added as a direct member.",
        },
        {
          status: 400,
        },
      );
    }

    if (!memberId) {
      return NextResponse.json(
        {
          message: "Member ID required",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================================
    // PROJECT MUST BELONG TO THIS MANAGER
    // ==========================================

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
          message: "Project not found or permission denied",
        },
        {
          status: 404,
        },
      );
    }

    // ==========================================
    // MEMBER MUST BELONG TO COMPANY
    // ==========================================

    const member = await User.findOne({
      _id: new mongoose.Types.ObjectId(memberId),

      companyId,

      status: "ACTIVE",
    });

    if (!member) {
      return NextResponse.json(
        {
          message: "Member not found",
        },
        {
          status: 404,
        },
      );
    }

    // ==========================================
    // ALREADY DIRECT MEMBER
    // ==========================================

    const alreadyMember = await ProjectMember.findOne({
      projectId: project._id,

      userId: member._id,
    });

    if (alreadyMember) {
      return NextResponse.json(
        {
          message: "Member already connected",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================================
    // GET CONNECTED TEAMS
    // ==========================================

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    });

    const teamIds = projectTeams.map((item: any) => item.teamId);

    // ==========================================
    // MEMBER ALREADY INSIDE CONNECTED TEAM ?
    // ==========================================

    const existsInsideTeam = await TeamMember.findOne({
      userId: member._id,

      teamId: {
        $in: teamIds,
      },
    });

    if (existsInsideTeam) {
      return NextResponse.json(
        {
          message: "Member already belongs to a connected team.",
        },
        {
          status: 400,
        },
      );
    }

    // ==========================================
    // CREATE
    // ==========================================

    await ProjectMember.create({
      projectId: project._id,

      userId: member._id,

      assignedByUserId: managerId,
    });

    return NextResponse.json(
      {
        message: "Member connected successfully",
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
