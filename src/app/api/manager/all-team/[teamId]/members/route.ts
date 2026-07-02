import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../../lib/db";
import mongoose from "mongoose";
import { auth } from "../../../../../../auth";
import Team from "../../../../../../model/team.model";
import TeamMember from "../../../../../../model/TeamMember";
import User from "../../../../../../model/user.model";
import Task from "../../../../../../model/task.model";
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
    console.log("TASK API HIT");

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

    const { teamId } = await params;

    // ==========================
    // VERIFY TEAM
    // ==========================

    const team = await Team.findOne({
      _id: new mongoose.Types.ObjectId(teamId),
      companyId,
    });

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
    // GET TEAM MEMBERS
    // ==========================

    const teamMembers = await TeamMember.find({
      companyId,
      teamId: team._id,
    })
      .populate("userId", "name email image status createdAt")
      .sort({
        createdAt: 1,
      });

    // ==========================
    // MANAGER
    // ==========================

    const manager = await User.findById(team.managerId).select(
      "name email image status createdAt",
    );

    // ==========================
    // LAST ACTIVITY
    // ==========================

    const members = await Promise.all(
      teamMembers.map(async (member) => {
        const lastTask = await Task.findOne({
          companyId,
          assignedToUserId: member.userId._id,
          assignedToTeamId: team._id,
        })
          .sort({
            lastActivityAt: -1,
          })
          .select("lastActivityAt");

        return {
          _id: member.userId._id,

          name: member.userId.name,

          email: member.userId.email,

          image: member.userId.image,

          role: "Member",

          status: member.userId.status,

          joined: member.createdAt,

          lastActivity: lastTask?.lastActivityAt || null,
        };
      }),
    );

    // ==========================
    // PUT MANAGER FIRST
    // ==========================

    const data = [
      {
        _id: manager?._id,

        name: manager?.name,

        email: manager?.email,

        image: manager?.image,

        role: "Manager",

        status: manager?.status,

        joined: team.createdAt,

        lastActivity: members[0]?.lastActivity || null,
      },

      ...members.filter((m) => String(m._id) !== String(manager?._id)),
    ];

    // ==========================
    // RETURN
    // ==========================

    return NextResponse.json(
      {
        totalMembers: data.length,

        members: data,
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
