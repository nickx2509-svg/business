import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import User from "../../../../../model/user.model";
import Membership from "../../../../../model/membership.model";
import Team from "../../../../../model/team.model";
import TeamMember from "../../../../../model/TeamMember";


interface RouteContext {
  params: Promise<{
    employeeId: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    await connectDB();

    const { employeeId } = await context.params;

    if (!employeeId) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee ID is required.",
        },
        { status: 400 }
      );
    }

    if (!mongoose.Types.ObjectId.isValid(employeeId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid employee ID.",
        },
        { status: 400 }
      );
    }

    const user = await User.findById(employeeId)
      .select("_id name email")
      .lean();

    if (!user) {
      return NextResponse.json(
        {
          success: false,
          message: "Employee not found.",
        },
        { status: 404 }
      );
    }

    /*
     * Find the employee's active company membership.
     *
     * Since your current route is being used from the Admin People page,
     * this gets the employee's active membership.
     */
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

    /*
     * Get every team belonging to this company.
     */
    const teams = await Team.find({
      companyId,
    })
      .populate({
        path: "managerId",
        select: "name",
      })
      .sort({ name: 1 })
      .lean();

    /*
     * Get all team memberships for this employee.
     */
    const connectedTeamMembers = await TeamMember.find({
      userId: employeeId,
      companyId,
    })
      .select("teamId")
      .lean();

    const connectedTeamIds = new Set(
      connectedTeamMembers.map((member) =>
        member.teamId.toString()
      )
    );

    /*
     * Count members in each team.
     */
    const memberCounts = await TeamMember.aggregate([
      {
        $match: {
          companyId: new mongoose.Types.ObjectId(
            companyId.toString()
          ),
        },
      },
      {
        $group: {
          _id: "$teamId",
          memberCount: {
            $sum: 1,
          },
        },
      },
    ]);

    const memberCountMap = new Map(
      memberCounts.map((item) => [
        item._id.toString(),
        item.memberCount,
      ])
    );

    const teamOptions = teams.map((team) => ({
      _id: team._id.toString(),
      name: team.name,
      lead: team.managerId
        ? {
            name: (team.managerId as { name?: string }).name ?? "",
          }
        : null,
      memberCount:
        memberCountMap.get(team._id.toString()) ?? 0,
      connected: connectedTeamIds.has(team._id.toString()),
    }));

    return NextResponse.json(
      {
        success: true,
        teams: teamOptions,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error(
      "GET employee team options error:",
      error
    );

    return NextResponse.json(
      {
        success: false,
        message: "Failed to load team options.",
      },
      { status: 500 }
    );
  }
}