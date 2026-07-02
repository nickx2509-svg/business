import { NextRequest, NextResponse } from "next/server";
import Project from "../../../../../../model/project.model";
import ProjectTeam from "../../../../../../model/projectTeam.model";
import ProjectMember from "../../../../../../model/projectMember.model";
import { auth } from "../../../../../../auth";
import connectDB from "../../../../../../lib/db";
import mongoose from "mongoose";

export async function DELETE(
  req: NextRequest,
  {
    params,
  }: {
    params: Promise<{ projectId: string }>;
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

    // =========================
    // VERIFY PROJECT
    // =========================

    const project = await Project.findOne({
      _id: new mongoose.Types.ObjectId(projectId),
      companyId,
      ownerId: managerId,
    });

    if (!project) {
      return NextResponse.json(
        { message: "Project not found." },
        { status: 404 },
      );
    }

    // =========================
    // DELETE RELATED DATA
    // =========================

    await ProjectMember.deleteMany({
      projectId: project._id,
    });

    await ProjectTeam.deleteMany({
      projectId: project._id,
    });

    // =========================
    // DELETE PROJECT
    // =========================

    await Project.deleteOne({
      _id: project._id,
    });

    return NextResponse.json(
      {
        message: "Project deleted successfully.",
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
