// GET THE ALL THE PROJECT FOR THE DEPARTMENT CONNECTION
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { auth } from "../../../../auth";
import connectDB from "../../../../lib/db";
import Project from "../../../../model/project.model";

export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorised",
        },
        { status: 401 },
      );
    }

    const companyId = session.user.companyId;

    if (!companyId) {
      return NextResponse.json(
        {
          success: false,
          message: "No company context found",
        },
        { status: 400 },
      );
    }

    if (!mongoose.Types.ObjectId.isValid(companyId)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid company ID",
        },
        { status: 400 },
      );
    }

    const companyObjectId = new mongoose.Types.ObjectId(companyId);

    const projects = await Project.find({
      companyId: companyObjectId,
    })
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        projects: projects.map((project) => ({
          _id: String(project._id),
          name: project.title,
          description: project.description ?? "",
          status: project.status,
          departmentId: project.departmentId
            ? String(project.departmentId)
            : null,
          assigned: Boolean(project.departmentId),
        })),
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("GET ALL PROJECTS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch projects",
      },
      { status: 500 },
    );
  }
}