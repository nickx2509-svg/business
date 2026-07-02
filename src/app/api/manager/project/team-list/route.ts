import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";

import Team from "../../../../../model/team.model";
import TeamMember from "../../../../../model/TeamMember";
import ProjectTeam from "../../../../../model/projectTeam.model";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id || !session.user.companyId) {
      return NextResponse.json(
        {
          message: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const projectId = req.nextUrl.searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        {
          message: "Project ID required",
        },
        {
          status: 400,
        },
      );
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    // =====================================
    // GET ALREADY CONNECTED TEAMS
    // =====================================

    const connectedTeams = await ProjectTeam.find({
      projectId: new mongoose.Types.ObjectId(projectId),
    }).select("teamId");

    const connectedTeamIds = connectedTeams.map((item: any) => item.teamId);

    // =====================================
    // ONLY AVAILABLE MANAGER TEAMS
    // =====================================

    const teams = await Team.find({
      companyId,
      managerId,
      status: "ACTIVE",

      _id: {
        $nin: connectedTeamIds,
      },
    })
      .populate("managerId", "name")
      .sort({
        createdAt: -1,
      });

    // =====================================
    // FORMAT
    // =====================================

    const formattedTeams = await Promise.all(
      teams.map(async (team: any) => {
        const memberCount = await TeamMember.countDocuments({
          teamId: team._id,
        });

        return {
          _id: team._id,
          name: team.name,
          description: team.description || "",
          manager: team.managerId?.name || "Unknown",
          memberCount,
          createdAt: team.createdAt,
        };
      }),
    );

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
