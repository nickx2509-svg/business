import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import User from "../../../../../../model/user.model";
import Membership from "../../../../../../model/membership.model";
import Team from "../../../../../../model/team.model";
import TeamMember from "../../../../../../model/TeamMember";

interface RouteContext {
  params: Promise<{
    employeeId: string;
    teamId: string;
  }>;
}

export async function POST(
  request: NextRequest,
  context: RouteContext
) {
  try {
    await connectDB();

    const { employeeId, teamId } = await context.params;

    if (!employeeId || !teamId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID and team ID are required.",
        },
        { status: 400 }
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !mongoose.Types.ObjectId.isValid(teamId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID or team ID.",
        },
        { status: 400 }
      );
    }

    const employee = await User.findById(employeeId)
      .select("_id name email")
      .lean();

    if (!employee) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    const membership = await Membership.findOne({
      userId: employeeId,
      status: "ACTIVE",
    })
      .select("companyId")
      .lean();

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "Active company membership not found.",
        },
        { status: 404 }
      );
    }

    const companyId = membership.companyId;

    const team = await Team.findOne({
      _id: teamId,
      companyId,
    })
      .select("_id name companyId")
      .lean();

    if (!team) {
      return NextResponse.json(
        {
          success: false,
          message: "Team not found in this company.",
        },
        { status: 404 }
      );
    }

    const existingTeamMember = await TeamMember.findOne({
      userId: employeeId,
      teamId,
      companyId,
    }).lean();

    if (existingTeamMember) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee is already connected to this team.",
        },
        { status: 409 }
      );
    }

    /*
     * This version allows an employee to belong to multiple teams.
     * If ARGUS should allow only one team per employee, see the
     * replacement logic below.
     */
    const teamMember = await TeamMember.create({
      userId: employeeId,
      teamId,
      companyId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Employee connected to team successfully.",
        teamMember: {
          _id: teamMember._id,
          userId: teamMember.userId,
          teamId: teamMember.teamId,
          companyId: teamMember.companyId,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(
      "POST employee team connection error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to connect employee to team.",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    await connectDB();

    const { employeeId, teamId } = await context.params;

    if (!employeeId || !teamId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID and team ID are required.",
        },
        { status: 400 }
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(employeeId) ||
      !mongoose.Types.ObjectId.isValid(teamId)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID or team ID.",
        },
        { status: 400 }
      );
    }

    const membership = await Membership.findOne({
      userId: employeeId,
      status: "ACTIVE",
    })
      .select("companyId")
      .lean();

    if (!membership) {
      return NextResponse.json(
        {
          success: false,
          message: "Active company membership not found.",
        },
        { status: 404 }
      );
    }

    const companyId = membership.companyId;

    const deletedTeamMember =
      await TeamMember.findOneAndDelete({
        userId: employeeId,
        teamId,
        companyId,
      });

    if (!deletedTeamMember) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee is not connected to this team.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Employee removed from team successfully.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "DELETE employee team connection error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to remove employee from team.",
      },
      { status: 500 }
    );
  }
}