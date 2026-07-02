import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../../lib/db";
import { auth } from "../../../../../../auth";
import Project from "../../../../../../model/project.model";
import ProjectMember from "../../../../../../model/projectMember.model";
export async function GET(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{
      projectId: string;
    }>;
  },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const companyId = new mongoose.Types.ObjectId(session.user.companyId);

    const managerId = new mongoose.Types.ObjectId(session.user.id);

    const { projectId } = await params;

    // ===========================
    // VERIFY PROJECT
    // ===========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
      approvalStatus: "APPROVED",
      isArchived: false,
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    // ===========================
    // GET MEMBERS
    // ===========================

    const members = await ProjectMember.find({
      projectId: project._id,
    })
      .populate("userId", "name email image role department")
      .populate("assignedByUserId", "name");

    // ===========================
    // FORMAT
    // ===========================

    const formattedMembers = members.map((member: any) => ({
      _id: member.userId._id,

      name: member.userId.name,

      email: member.userId.email,

      role: member.userId.role,

      department: member.userId.department,

      image: member.userId.image,

      assignedBy: member.assignedByUserId?.name,

      joinedAt: member.createdAt,
    }));

    return NextResponse.json(
      {
        members: formattedMembers,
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
