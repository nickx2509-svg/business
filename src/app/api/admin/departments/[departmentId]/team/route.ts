import { NextRequest, NextResponse } from "next/server";

import { auth } from "../../../../../../auth";
import connectDB from "../../../../../../lib/db";
import Team from "../../../../../../model/team.model";

export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      departmentId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "UNAUTHORISED" },
        { status: 401 },
      );
    }

    const { departmentId } = await params;

    if (!departmentId) {
      return NextResponse.json(
        { error: "Department ID is required" },
        { status: 400 },
      );
    }

const teams = await Team.find({
  companyId: session.user.companyId,
  departmentId,
  status: "ACTIVE",
})
  .select(
    "_id name description managerId memberIds active status departmentId"
  )
  .populate({
    path: "managerId",
    select: "_id name email",
  })
  .sort({ name: 1 })
  .lean();
    return NextResponse.json(
      {
        success: true,
        departmentId,
        teams,
        total: teams.length,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET DEPARTMENT TEAMS ERROR:", error);

    return NextResponse.json(
      {
        error: "Failed to fetch department teams",
      },
      { status: 500 },
    );
  }
}