import { NextResponse } from "next/server";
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
        approvalStatus: "REJECTED",
      },
      { new: true },
    );

    return NextResponse.json({
      message: "Project rejected",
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
