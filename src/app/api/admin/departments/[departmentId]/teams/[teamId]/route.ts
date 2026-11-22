// THIS API WILL CONNECT TEAM WITH THE DEPARTMENT CONNECT AS WELL AS DISCONNECT

import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { auth } from "../../../../../../../auth";
import connectDB from "../../../../../../../lib/db";

import Team from "../../../../../../../model/team.model";
import Department from "../../../../../../../model/department.model";

type RouteParams = {
  params: Promise<{
    departmentId: string;
    teamId: string;
  }>;
};

// CONNECT TEAM TO DEPARTMENT
export async function POST(
  req: NextRequest,
  { params }: RouteParams,
) {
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

    const { departmentId, teamId } = await params;

    if (!departmentId || !teamId) {
      return NextResponse.json(
        {
          success: false,
          error: "Department ID and Team ID are required",
        },
        {
          status: 400,
        },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(departmentId) ||
      !mongoose.Types.ObjectId.isValid(teamId)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid department ID or team ID",
        },
        {
          status: 400,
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
    const departmentObjectId = new mongoose.Types.ObjectId(departmentId);
    const teamObjectId = new mongoose.Types.ObjectId(teamId);

    const department = await Department.findOne({
      _id: departmentObjectId,
      companyId: companyObjectId,
      status: "ACTIVE",
    })
      .select("_id name companyId")
      .lean();

    if (!department) {
      return NextResponse.json(
        {
          success: false,
          error: "Department not found",
        },
        {
          status: 404,
        },
      );
    }

    const team = await Team.findOne({
      _id: teamObjectId,
      companyId: companyObjectId,
      status: "ACTIVE",
    });

    if (!team) {
      return NextResponse.json(
        {
          success: false,
          error: "Team not found",
        },
        {
          status: 404,
        },
      );
    }

    if (
      team.departmentId &&
      team.departmentId.toString() !== departmentId
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "This team is already assigned to another department",
          currentDepartmentId: team.departmentId.toString(),
        },
        {
          status: 409,
        },
      );
    }

    if (
      team.departmentId &&
      team.departmentId.toString() === departmentId
    ) {
      return NextResponse.json(
        {
          success: true,
          message: "Team is already connected to this department",
          team: {
            id: team._id.toString(),
            name: team.name,
            departmentId,
          },
        },
        {
          status: 200,
        },
      );
    }

    team.departmentId = departmentObjectId;

    await team.save();

    return NextResponse.json(
      {
        success: true,
        message: "Team connected to department successfully",
       team: {
  _id: team._id.toString(),
  name: team.name,
  departmentId,
},
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("CONNECT TEAM TO DEPARTMENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to connect team to department",
      },
      {
        status: 500,
      },
    );
  }
}

// DISCONNECT TEAM FROM DEPARTMENT
export async function DELETE(
  req: NextRequest,
  { params }: RouteParams,
) {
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

    const { departmentId, teamId } = await params;

    if (!departmentId || !teamId) {
      return NextResponse.json(
        {
          success: false,
          error: "Department ID and Team ID are required",
        },
        {
          status: 400,
        },
      );
    }

    if (
      !mongoose.Types.ObjectId.isValid(departmentId) ||
      !mongoose.Types.ObjectId.isValid(teamId)
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid department ID or team ID",
        },
        {
          status: 400,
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
    const departmentObjectId = new mongoose.Types.ObjectId(departmentId);
    const teamObjectId = new mongoose.Types.ObjectId(teamId);

    const department = await Department.findOne({
      _id: departmentObjectId,
      companyId: companyObjectId,
      status: "ACTIVE",
    })
      .select("_id name companyId")
      .lean();

    if (!department) {
      return NextResponse.json(
        {
          success: false,
          error: "Department not found",
        },
        {
          status: 404,
        },
      );
    }

    const team = await Team.findOne({
      _id: teamObjectId,
      companyId: companyObjectId,
      status: "ACTIVE",
    });

    if (!team) {
      return NextResponse.json(
        {
          success: false,
          error: "Team not found",
        },
        {
          status: 404,
        },
      );
    }

    if (!team.departmentId) {
      return NextResponse.json(
        {
          success: false,
          error: "This team is not connected to any department",
        },
        {
          status: 409,
        },
      );
    }

    if (team.departmentId.toString() !== departmentId) {
      return NextResponse.json(
        {
          success: false,
          error: "This team is connected to another department",
          currentDepartmentId: team.departmentId.toString(),
        },
        {
          status: 409,
        },
      );
    }

    team.departmentId = null;

    await team.save();

    return NextResponse.json(
      {
        success: true,
        message: "Team disconnected from department successfully",
       team: {
  _id: team._id.toString(),
  name: team.name,
  departmentId: null,
},
      },
      {
        status: 200,
      },
    );
  } catch (error) {
    console.error("DISCONNECT TEAM FROM DEPARTMENT ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        error: "Failed to disconnect team from department",
      },
      {
        status: 500,
      },
    );
  }
}