import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "../../../../../lib/db";
import { auth } from "../../../../../auth";
import Project from "../../../../../model/project.model";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ projectId: string }> },
) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { projectId } = await params;

    const project = await Project.findByIdAndUpdate(
      projectId,
      {
        approvalStatus: "APPROVED",
        status: "ACTIVE",
        approvedByUserId: new mongoose.Types.ObjectId(session.user.id),
      },
      { new: true },
    );

    return NextResponse.json({
      message: "Project approved",
      project,
    });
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
