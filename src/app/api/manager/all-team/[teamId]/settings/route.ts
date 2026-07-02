import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Team from "../../../../../../model/team.model";
import TeamMember from "../../../../../../model/TeamMember";
import ProjectTeam from "../../../../../../model/projectTeam.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      teamId: string;
    }>;
  },
) {
  try {
    console.log("API HIT");
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { teamId } = await params;

    // ==========================
    // VERIFY TEAM
    // ==========================

    const team = await Team.findById(teamId);

    console.log(team);

    if (!team) {
      return NextResponse.json(
        {
          message: "Team not found.",
        },
        {
          status: 404,
        },
      );
    }

    // ==========================
    // MEMBER COUNT
    // ==========================

    const memberCount = await TeamMember.countDocuments({
      companyId,
      teamId: team._id,
    });

    // ==========================
    // PROJECT COUNT
    // ==========================

    const projectCount = await ProjectTeam.countDocuments({
      teamId: team._id,
    });

    // ==========================
    // RETURN
    // ==========================

    return NextResponse.json(
      {
        team: {
          _id: team._id,

          name: team.name,

          description: team.description,

          manager: team.managerId,

          status: team.status,

          active: team.active,

          createdAt: team.createdAt,

          approvedAt: team.approvedAt,

          memberCount,

          projectCount,

          permissions: {
            allowTaskCreation: team.allowTaskCreation ?? true,

            allowFileUpload: team.allowFileUpload ?? true,

            allowMemberInvite: team.allowMemberInvite ?? false,
          },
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
