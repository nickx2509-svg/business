import { NextRequest, NextResponse } from "next/server";
import ProjectTeam from "../../../../../../model/projectTeam.model";
import Project from "../../../../../../model/project.model";
import { auth } from "../../../../../../auth";
import connectDB from "../../../../../../lib/db";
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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // ===========================
    // VERIFY PROJECT
    // ===========================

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

    // ===========================
    // GET CONNECTED TEAMS
    // ===========================

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    })
      .populate("teamId", "name description managerId createdAt")
      .populate("assignedByUserId", "name");

    // ===========================
    // FORMAT
    // ===========================

    const formattedTeams = projectTeams.map((item: any) => ({
      _id: item.teamId._id,

      name: item.teamId.name,

      description: item.teamId.description,

      managerId: item.teamId.managerId,

      assignedBy: item.assignedByUserId?.name,

      connectedAt: item.createdAt,
    }));

    return NextResponse.json(
      {
        teams: formattedTeams,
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
