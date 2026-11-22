// GET ALL THE ACTIVE TEAMS OF THE CURRENT COMPANY
// Used for Department-Team connection

import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Team from "../../../../model/team.model";

export async function GET() {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          error: "UNAUTHORISED",
        },
        {
          status: 401,
        },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          success: false,
          error: "No company context found",
        },
        {
          status: 400,
        },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid company ID",
        },
        {
          status: 400,
        },
      );
    }

    const companyObjectId = new mongoose.Types.ObjectId(companyId);

    const teams = await Team.find({
      companyId: companyObjectId,
      status: "ACTIVE",
    })
      .select(
        "_id name description managerId memberIds active status departmentId",
      )
      .populate({
        path: "managerId",
        select: "_id name email",
      })
      .sort({ name: 1 })
      .lean();

    const formattedTeams = teams.map((team) => ({
      id: team._id.toString(),
      name: team.name,
      description: team.description ?? "",

      manager:
        team.managerId &&
        typeof team.managerId === "object" &&
        "name" in team.managerId
          ? {
              id: team.managerId._id.toString(),
              name: team.managerId.name,
              email:
                "email" in team.managerId
                  ? team.managerId.email
                  : undefined,
            }
          : null,

      memberCount: team.memberIds?.length ?? 0,

      active: team.active ?? true,
      status: team.status,

      // null means the team is not assigned to any department
      departmentId: team.departmentId
        ? team.departmentId.toString()
        : null,

      assigned: Boolean(team.departmentId),
    }));

    return NextResponse.json(
      {
        success: true,
        teams: formattedTeams,
        total: formattedTeams.length,
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("GET COMPANY TEAMS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch company teams",
      },
      {
        status: 500,
      },
    );
  }
}