import { NextRequest, NextResponse } from "next/server";
import connectDB from "../../../../../lib/db";
import mongoose from "mongoose";
import { auth } from "../../../../../auth";
import Project from "../../../../../model/project.model";
import ProjectTeam from "../../../../../model/projectTeam.model";
import TeamMember from "../../../../../model/TeamMember";
import ProjectMember from "../../../../../model/projectMember.model";
import User from "../../../../../model/user.model";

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

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { searchParams } = new URL(req.url);

    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        {
          message: "Project id is required",
        },
        {
          status: 400,
        },
      );
    }

    // =========================================
    // VERIFY PROJECT
    // =========================================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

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

    // =========================================
    // FIND CONNECTED TEAMS
    // =========================================

    const projectTeams = await ProjectTeam.find({
      projectId: project._id,
    }).select("teamId");

    const teamIds = projectTeams.map((item: any) => item.teamId);

    // =========================================
    // FIND MEMBERS INSIDE CONNECTED TEAMS
    // =========================================

    const teamMembers = await TeamMember.find({
      teamId: {
        $in: teamIds,
      },
    }).select("userId");

    const teamMemberIds = teamMembers.map((item: any) =>
      item.userId.toString(),
    );

    // =========================================
    // FIND ALREADY DIRECT MEMBERS
    // =========================================

    const directMembers = await ProjectMember.find({
      projectId: project._id,
    }).select("userId");

    const directMemberIds = directMembers.map((item: any) =>
      item.userId.toString(),
    );

    // =========================================
    // REMOVE DUPLICATES
    // =========================================

    const excludedIds = [...new Set([...teamMemberIds, ...directMemberIds])];

    // =========================================
    // GET AVAILABLE COMPANY MEMBERS
    // =========================================

    const members = await User.find({
      companyId,
      status: "ACTIVE",
      _id: {
        $nin: [...excludedIds, managerId],
      },
    })
      .select("name email image")
      .sort({
        createdAt: -1,
      });

    return NextResponse.json(
      {
        members,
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
