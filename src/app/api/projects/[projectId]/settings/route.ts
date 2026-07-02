import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";

import { auth } from "../../../../../auth";

import Project from "../../../../../model/project.model";

import ProjectTeam from "../../../../../model/projectTeam.model";

import ProjectMember from "../../../../../model/projectMember.model";

import Team from "../../../../../model/team.model";

import TeamMember from "../../../../../model/TeamMember";

import User from "../../../../../model/user.model";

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

    // =====================================
    // AUTH
    // =====================================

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

    const { projectId } = await params;

    // =====================================
    // VALIDATE PROJECT
    // =====================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),

      companyId: new mongoose.Types.ObjectId(companyId),

      isArchived: false,
    }).lean();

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

    // =====================================
    // CONNECTED TEAMS
    // =====================================

    const projectTeams = await ProjectTeam.find({
      projectId: new mongoose.Types.ObjectId(projectId),
    }).lean();

    const teamIds = projectTeams.map((item: any) => item.teamId);

    const teams = await Team.find({
      _id: {
        $in: teamIds,
      },
    })
      .select("_id name")
      .lean();

    // =====================================
    // TEAM MEMBER COUNTS
    // =====================================

    const connectedTeams = await Promise.all(
      teams.map(async (team: any) => {
        const totalMembers = await TeamMember.countDocuments({
          teamId: team._id,
        });

        return {
          _id: team._id,

          name: team.name,

          totalMembers,
        };
      }),
    );

    // =====================================
    // DIRECT MEMBERS
    // =====================================

    const projectMembers = await ProjectMember.find({
      projectId: new mongoose.Types.ObjectId(projectId),
    }).lean();

    const userIds = projectMembers.map((item: any) => item.userId);

    const users = await User.find({
      _id: {
        $in: userIds,
      },
    })
      .select("_id name image")
      .lean();

    const directMembers = users.map((user: any) => ({
      _id: user._id,

      name: user.name,

      image: user.image || "",
    }));

    // =====================================
    // RESPONSE
    // =====================================

    return NextResponse.json(
      {
        project,

        connectedTeams,

        directMembers,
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
