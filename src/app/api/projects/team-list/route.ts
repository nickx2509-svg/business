import { NextResponse } from "next/server";

import mongoose from "mongoose";

import { auth } from "../../../../auth";

import connectDB from "../../../../lib/db";

import Team from "../../../../model/team.model";

import TeamMember from "../../../../model/TeamMember";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.companyId) {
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

    const teams = await Team.find({
      companyId: new mongoose.Types.ObjectId(companyId),
    })
      .populate("managerId", "name")
      .sort({
        createdAt: -1,
      });

    const formattedTeams = await Promise.all(
      teams.map(async (team: any) => {
        const memberCount = await TeamMember.countDocuments({
          teamId: team._id,
        });

        return {
          _id: team._id,

          name: team.name,

          manager: team.managerId?.name || "No Manager",

          memberCount,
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
